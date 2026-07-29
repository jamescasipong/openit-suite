import { deleteCookie, getCookie } from "hono/cookie";
import jwt from "jsonwebtoken";
import { SECRET_KEY } from "../config/envSettings.js";
import type { JWTPayload } from "../types/jwt.js";

export const getUser = (app: any) => {
  app.use("*", async (ctx: any, next: any) => {
    // Get the token from cookies
    const token = getCookie(ctx, "token");

    if (token == null){
      console.log("No token found in cookies"); // Debugging line to check if token is null
    }
    console.log("Token from cookie:", token, new Date()); // Debugging line to check the token

    // If no token is present
    if (!token) {
      return ctx.json(
        {
          success: false,
          error: "Authentication required",
          message: "No authentication token found in cookies",
          solution: "Please login to obtain a valid token",
          statusCode: 401,
          // documentation: 'https://your-api-docs.com/auth-required'
        },
        401
      );
    }

    try {
      // Verify the token
      const decoded = jwt.verify(token, SECRET_KEY) as JWTPayload;
      console.log("Decoded JWT payload:", decoded); // Debugging line to check the decoded payload

      // Initialize context state if it doesn't exist
      ctx.set("user", decoded || {});

      // Add some debug information
      // ctx.state.authDebug = {
      //   tokenSource: "cookie",
      //   verification: "success",
      //   tokenIssuedAt: new Date(decoded.iat * 1000).toISOString(),
      //   tokenExpiresAt: decoded.exp
      //     ? new Date(decoded.exp * 1000).toISOString()
      //     : "Never",
      // };
      
      // try {
      //   // const deviceSession = await deviceUserSession(decoded.userSessionId)

      //   // if (deviceSession.expiration < new Date()){
      //   //   deleteCookie(ctx, "token", { path: "/"})
          
      //   //   return ctx.json({
      //   //     success: false,
      //   //     error: "Session Error",
      //   //     message: "Your session is invalid or expired",
      //   //     statusCode: 401,
      //   //   }, 401);
      //   // }

      // }
      // catch {
      //   deleteCookie(ctx, "token", { path: "/" });

      //   return ctx.json({
      //     success: false,
      //     error: "Session Error",
      //     message: "Your session is invalid or expired",
      //     statusCode: 401,
      //     // documentation: 'https://your-api-docs.com/session-error'
      //   }, 401)
      // }

      return next();
    } catch (error: any) {
      // console.log('JWT Verification Error:', error); // Log the error for debugging
      // Handle different JWT error cases
      let errorDetails = {
        success: false,
        statusCode: 401,
        error: "Authentication failed",
        token: token.substring(0, 10) + "...", // Show partial token for debugging
      };

      if (error instanceof jwt.TokenExpiredError) {
        Object.assign(errorDetails, {
          message: "Token has expired",
          solution: "Please refresh your token or login again",
          expiredAt: new Date(error.expiredAt).toISOString(),
          // documentation: 'https://your-api-docs.com/token-expired'
        });
      } else if (error instanceof jwt.JsonWebTokenError) {
        Object.assign(errorDetails, {
          message: "Malformed token",
          solution: "Please ensure you're using a valid token",
          errorType: error.name,
          // documentation: 'https://your-api-docs.com/invalid-token'
        });
      } else {
        Object.assign(errorDetails, {
          message: "Unexpected authentication error",
          solution: "Please contact support",
          errorDetails: error.message,
          // documentation: 'https://your-api-docs.com/auth-help'
        });
      }

      // Log the full error server-side
      console.error("JWT Verification Error:", {
        error: error.name,
        message: error.message,
        stack: error.stack,
        receivedToken: token,
      });

      return ctx.json(errorDetails, 401);
    }
  });
};
