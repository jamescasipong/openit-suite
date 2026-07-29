import { Hono } from "hono";
import { deleteSession, signIn, signUp } from "../auth/authService.js";
import { getCookie, setCookie } from "hono/cookie";
import {
  COOKIE_EXPIRATION,
  COOKIE_NAME,
  COOKIE_NAME_REFRESH,
  COOKIE_EXPIRATION_REFRESH,
  JWT_EXPIRATION,
  SECRET_KEY,
} from "../config/envSettings.js";
import { getConnInfo } from "hono/lambda-edge";
import { getUser } from "../utils/userState.js";
import type { JWTPayload, UserPayLoad } from "../types/jwt.js";
import { generateRefreshToken, generateToken, verifyToken } from "../utils/jwtUtils.js";
import jwt from "jsonwebtoken";
import prisma from "../../prisma/client.js";
import { validateAndUpdateSession } from "../services/sessionService.js";

const authRoute = new Hono();

authRoute.post("/signin", async (c) => {
  console.log("signinHandler");
  const userAgent = c.req.header("User-Agent") ?? "unknown";

  let ipAddress = "unknown";
  try {
    ipAddress =
      c.req.header("CF-Connecting-IP") ||  // Cloudflare
      c.req.header("X-Forwarded-For")?.split(',')[0]?.trim() ||  // Load balancer/proxy
      c.req.header("X-Real-IP") ||  // Nginx proxy
      c.req.header("X-Client-IP") ||  // Apache
      c.req.header("True-Client-IP") ||  // Akamai/Cloudflare
      "unknown";
  } catch {
    console.warn("getConnInfo not available on this platform.");
  }

  const { email, password, totpToken } = await c.req.json();
  const remember = c.req.query("remember") === "true";

  if (!email || !password) {
    return c.json({ error: "Email and password are required" }, 400);
  }

  try {
    const result = await signIn({
      email,
      password,
      remember,
      userAgent,
      ipAddress,
      totpToken,
    });

    // If TOTP is required, return special response
    if ('requiresTotp' in result && result.requiresTotp) {
      return c.json({
        success: false,
        requiresTotp: true,
        message: result.message,
      }, 200);
    }

    // Maximum allowed cookie age is 400 days (34560000 seconds)
    const MAX_COOKIE_AGE = 34560000;

    // Standard cookie options - 30 days for remember me, otherwise short session
    const cookieOptions = {
      secure: true,
      httpOnly: true,
      path: "/",
      sameSite: "none" as const,
      maxAge: remember ? Math.min(2592000, MAX_COOKIE_AGE) : COOKIE_EXPIRATION,
    };

    // Refresh token cookie options with longer expiry but within limits
    const refreshCookieOptions = {
      ...cookieOptions,
      // 180 days for remember me, otherwise use configured refresh expiration
      maxAge: remember ? Math.min(15552000, MAX_COOKIE_AGE) : Math.min(COOKIE_EXPIRATION_REFRESH * 3600, MAX_COOKIE_AGE),
    };

    if ('token' in result && result.token) {
      // Set access token cookie
      setCookie(c, COOKIE_NAME, result.token, cookieOptions);

      // Set refresh token cookie if available
      if (result.refreshToken) {
        setCookie(c, COOKIE_NAME_REFRESH, result.refreshToken, refreshCookieOptions);
      }

      console.log("User signed in successfully");
      return c.json(
        {
          status: "success",
          message: "User signed in successfully",
          data: {
            ...result,
            // Don't expose refresh token in response body for security
            refreshToken: undefined,
          },
        },
        200
      );
    } else {
      throw new Error("Authentication failed - no token received");
    }
  } catch (error: any) {
    return c.json({
      success: false,
      error: error.message
    }, 401);
  }
});

authRoute.post("/signup", async (c: any) => {
  const body = await c.req.json();
  const { email, password, username, tenantId } = body;

  console.log("signUpHandler", { email, password, username, tenantId });
  try {
    const user = await signUp(email, username, password, tenantId);
    return c.json(user);
  } catch (error: any) {
    return c.json({ error: error.message }, 401);
  }
});

authRoute.post("/delete-session", async (c: any) => {
  const user: JWTPayload = getUser(c);

  try {
    // Assuming you have a function to delete the session by ID
    await deleteSession(user.userSessionId);
    return c.json({ message: "Session deleted successfully" });
  } catch (error: any) {
    return c.json({ error: error.message }, 401);
  }
});

/**
 * Refresh access token using a valid refresh token
 * POST /auth/refresh
 */
authRoute.post("/refresh", async (c) => {
  try {
    // Get refresh token from cookie or request body
    const refreshToken = c.req.header("X-Refresh-Token") ||
      getCookie(c, COOKIE_NAME_REFRESH) ||
      (await c.req.json()).refreshToken;

    if (!refreshToken) {
      return c.json({
        success: false,
        error: "Refresh token is required"
      }, 400);
    }

    // Verify refresh token
    const decoded = jwt.verify(refreshToken, SECRET_KEY) as any;

    // Check if this is actually a refresh token
    if (decoded.type !== 'refresh') {
      return c.json({
        success: false,
        error: "Invalid refresh token"
      }, 401);
    }

    // Validate session still exists and is active
    const session = await validateAndUpdateSession(decoded.sessionId);
    if (!session) {
      return c.json({
        success: false,
        error: "Session expired or invalidated"
      }, 401);
    }

    // Get user information
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: { tenant: true },
    });

    if (!user) {
      return c.json({
        success: false,
        error: "User not found"
      }, 404);
    }

    // Generate new payload
    const userPayload: UserPayLoad = {
      id: user.id,
      email: user.email,
      username: user.username,
      tenantId: user.tenantId,
      role: user.role,
      tenant: user.tenant.name,
      userSessionId: decoded.sessionId,
    };

    // Generate new access token
    const newAccessToken = generateToken(userPayload, JWT_EXPIRATION);

    // Generate new refresh token (token rotation for security)
    const newRefreshToken = generateRefreshToken(
      user.id,
      decoded.sessionId,
      decoded.exp ? (decoded.exp - Math.floor(Date.now() / 1000)) : '30d' // Keep same expiry
    );

    // Set cookies
    // Maximum allowed cookie age is 400 days (34560000 seconds)
    const MAX_COOKIE_AGE = 34560000;

    const cookieOptions = {
      secure: true,
      httpOnly: true,
      path: "/",
      sameSite: "none" as const,
      maxAge: Math.min(JWT_EXPIRATION, MAX_COOKIE_AGE)
    };

    const refreshCookieOptions = {
      ...cookieOptions,
      // Ensure refresh token expiry is within the allowed limits
      maxAge: Math.min(COOKIE_EXPIRATION_REFRESH * 3600, MAX_COOKIE_AGE) // Convert hours to seconds, cap at max allowed
    };

    setCookie(c, COOKIE_NAME, newAccessToken, cookieOptions);
    setCookie(c, COOKIE_NAME_REFRESH, newRefreshToken, refreshCookieOptions);

    return c.json({
      status: "success",
      message: "Token refreshed successfully",
      data: {
        token: newAccessToken,
        // Don't expose refresh token in response body for security
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          tenantId: user.tenantId,
          role: user.role,
          tenant: user.tenant.name,
        }
      }
    });
  } catch (error) {
    console.error("Error refreshing token:", error);

    if (error instanceof jwt.TokenExpiredError) {
      return c.json({
        success: false,
        error: "Refresh token expired",
        code: "TOKEN_EXPIRED"
      }, 401);
    }

    return c.json({
      success: false,
      error: "Invalid refresh token",
      code: "INVALID_TOKEN"
    }, 401);
  }
});

export default authRoute;
