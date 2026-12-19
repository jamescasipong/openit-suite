import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import deviceRoutes from "./routes/device.js";
import tenantRoute from "./routes/tenant.js";
import userRoute from "./routes/user.js";
import authRoute from "./routes/auth.js";
import totpRoute from "./routes/totp.js";
import employeeRoute from "./routes/employee.js";
import employeeDeviceRoute from "./routes/employeeDevice.js";
import signFormSessionRoute from "./routes/signFormSession.js";
import { COOKIE_NAME, PORT } from "./config/envSettings.js";
import { decodeToken, isJwtExpired, verifyToken } from "./utils/jwtUtils.js";
import departmentRoute from "./routes/department.js";
import sessionsRoute from "./routes/sessions.js";
import { notFoundHandler } from "./middleware/notFoundMiddleware.js";
import { deleteCookie } from "hono/cookie";
import {
  deviceUserSession,
  getUserSession,
  signOut,
} from "./auth/authService.js";
import { validateAndUpdateSession } from "./services/sessionService.js";
import type { JWTPayload } from "./types/jwt.js";
import { getUser as getUserMiddle } from "./middleware/getUserMiddleware.js";
import { getUser } from "./utils/userState.js";
import employeeStatusRoutes from "./routes/employeeStatus.js";
const app = new Hono().basePath("/api/v1");
import { rateLimiter } from "hono-rate-limiter";
import notificationRoute from "./routes/notification.js";
import {
  retrieveSignFormSessionById,
  signFormSession,
} from "./services/signFormSessionServices.js";
import {
  createUserByInvite,
  createUserWithTenant,
  resetPassword,
  retrieveUserById,
  sendTokenForResetPassword,
  verifyUser,
} from "./services/userServices.js";
import { createAccountLimiter } from "./lib/rateLimiter.js";
import invitationRoute from "./routes/invitation.js";
import {
  ApiException,
  BadRequestException,
  NotFoundException,
  UnauthorizedException,
} from "./exceptions/ApiException.js";
import emailProviderRoute from "./routes/emailProvider.js";
import storageRoute from "./routes/storage.js";
import { deleteFromRedis, getFromRedis, saveToRedis } from "./utils/redisClient.js";
import aiRoute from "./routes/ai.js";
import mcpRoute from "./routes/mcp.js";

console.log("CORS_ORIGIN", process.env.CORS_ORIGIN);
const CORS_ORIGIN = process.env.CORS_ORIGIN as string;
const CORS_ORIGIN_2 = process.env.CORS_ORIGIN_2 as string;

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  CORS_ORIGIN_2,
  CORS_ORIGIN,
];

app.use("*", async (c: any, next) => {
  const middleware = cors({
    origin: allowedOrigins,
    allowHeaders: [
      "Content-Type",
      "Authorization",
      "X-Custom-Header",
      "Upgrade-Insecure-Requests",
    ],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length", "X-Kuma-Revision"],
    maxAge: 600,
    credentials: true, // ✅ Required for cookies
  });
  return middleware(c, next);
});

app.get("/user/:id/signature", async (c) => {
  const userId = c.req.param("id");

  try {
    const user = await retrieveUserById(userId);

    if (!user) {
      return c.json(
        {
          status: "error",
          message: "User not found",
          error: {
            code: 404,
            type: "NotFound",
            details: "The requested user was not found.",
          },
        },
        404
      );
    }

    return c.json({
      status: "success",
      message: "User signature retrieved successfully",
      data: { signatureUrl: user.signatureUrl },
    });
  } catch (e: any) {
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while retrieving user signature.",
        },
      },
      500
    );
  }
});

app.post("reset-password/request-token", async (c) => {
  const { email } = await c.req.json();

  console.log("reset-password request-token", { email });
  if (!email) {
    return c.json(
      {
        status: "error",
        message: "Email is required",
        error: {
          code: 400,
          type: "BadRequest",
          details: "Email is missing from the request.",
        },
      },
      400
    );
  }

  try {
    const token = await sendTokenForResetPassword(email);

    return c.json({
      status: "success",
      message: "Password reset token created successfully",
      data: { token },
    });
  } catch (error: any) {
    if (error instanceof ApiException) {
      return c.json(
        {
          status: "error",
          message: error.message,
          error: {
            code: error.statusCode,
            type: error.errorType,
            details: error.details,
          },
        },
        error.statusCode as any
      );
    }

    return c.json(
      {
        status: "error",
        message: error.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while creating password reset token.",
        },
      },
      500
    );
  }
});

app.post("reset-password/verify-token", async (c) => {
  const authHeader = c.req.header("Authorization");

  console.log("reset-password verify-token", { authHeader });

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return c.json(
      {
        error:
          "Authorization header missing or malformed. Expected format: 'Bearer <token>'",
      },
      401
    );
  }

  const token = authHeader.replace("Bearer ", "").trim();
  if (!token) {
    return c.json({ error: "No token provided in Authorization header" }, 401);
  }
  try {
    const decoded = verifyToken(token) as any;

    return c.json({
      message: "Token is valid",
      payload: decoded,
    });
  } catch (error) {
    return c.json(
      {
        error: "Invalid or expired token",
        details: error instanceof Error ? error.message : String(error),
      },
      401
    );
  }
});

app.post("/reset-password", async (c) => {
  const { userId, newPassword } = await c.req.json();
  console.log("reset-password", { userId, newPassword });
  const authHeader = c.req.header("Authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return c.json(
      {
        error:
          "Authorization header missing or malformed. Expected format: 'Bearer <token>'",
      },
      401
    );
  }

  const token = authHeader.replace("Bearer ", "").trim();
  if (!token) {
    return c.json({ error: "No token provided in Authorization header" }, 401);
  }

  try {
    verifyToken(token) as any;
    
    await resetPassword(userId, newPassword);

    return c.json({
      status: "success",
      message: "Password reset successfully",
    });
  } catch (error: any) {
    if (error instanceof ApiException ) {
      return c.json(
        {
          status: "error",
          message: error.message,
          error: {
            code: error.statusCode,
            type: error.errorType,
            details: error.details,
          },
        },
        error.statusCode as any
      );
    }


    return c.json(
      {
        status: "error",
        message: error.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while resetting the password.",
        },
      },
      500
    );
  }
});

app.route("/auth", authRoute);

// TOTP routes
app.route("/totp", totpRoute);


app.post("/user/verify-email", async (c) => {
  const { token } = c.req.query();

  console.log("verify-invite token", token);

  if (!token) {
    return c.json(
      {
        status: "error",
        message: "Invite token is required",
        error: {
          code: 400,
          type: "BadRequest",
          details: "Invite token is missing from the request.",
        },
      },
      400
    );
  }

  try {
    verifyToken(token);
  } catch (error: any) {
    return c.json(
      {
        status: "error",
        message: "Invalid token or token has expired",
        error: {
          code: 400,
          type: "BadRequest",
          details: "The invite token is invalid or has already been used.",
        },
      },
      400
    );
  }

  try {
    const decodedCode = decodeToken(token) as {
      id: string;
      email: string;
    };

    await verifyUser(decodedCode.id);

    return c.json({
      status: "success",
      message: "Invite token verified successfully",
      data: decodedCode.email,
    });
  } catch (error: any) {
    console.error("Error verifying invite token:", error);

    if (error instanceof ApiException) {
      return c.json(
        {
          status: "error",
          message: error.message,
          error: {
            code: error.statusCode,
            type: error.errorType,
            details: error.details,
          },
        },
        error.statusCode as any
      );
    }

    return c.json(
      {
        status: "error",
        message: "Invalid or expired invite token",
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while verifying the invite token.",
        },
      },
      401
    );
  }
});

app.post("/create-account/invite", createAccountLimiter, async (c) => {
  const user = await c.req.json();

  console.log("user", user);

  try {
    const newUser = await createUserByInvite(user);

    return c.json({
      status: "success",
      message: "User created successfully",
      data: newUser,
    });

    
  } catch (error: any) {
    if (error instanceof ApiException) {

      console.error("Error creating user by invite:", error);
      return c.json(
        {
          status: "error",
          message: error.message,
          error: {
            code: error.statusCode,
            type: error.errorType,
            details: error.details,
          },
        },
        error.statusCode as any
      );
    }
    console.error("Unexpected error creating user by invite:", error);
    return c.json(
      {
        status: "error",
        message: error.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while creating user.",
        },
      },
      500
    );
  }
});

app.post("/create-account", createAccountLimiter, async (c) => {
  const user = await c.req.json();

  try {
    const newUser = await createUserWithTenant(user);

    return c.json({
      status: "success",
      message: "User created successfully",
      data: newUser,
    });
  } catch (error: any) {
    console.log("error", error);

    if (error instanceof ApiException) {
            console.error("ApiException occurred:", error.message);

      return c.json(
        {
          status: "error",
          message: error.message,
          error: {
            code: error.statusCode,
            type: error.errorType,
            details: error.details,
          },
        },
        error.statusCode as any
      );
    }

    return c.json(
      {
        status: "error",
        message: error.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while creating user.",
        },
      },
      500
    );
    
  }
});

app.post("/verify-token", async (c) => {
  // Extract the "Authorization" header
  const authHeader = c.req.header("Authorization");

  // Check if the Authorization header is present and well-formed
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return c.json(
      {
        error:
          "Authorization header missing or malformed. Expected format: 'Bearer <token>'",
      },
      401
    );
  }

  // Extract the token string from the Authorization header
  const token = authHeader.replace("Bearer ", "").trim();

  // Ensure token is not an empty string after trimming
  if (!token) {
    return c.json({ error: "No token provided in Authorization header" }, 401);
  }

  try {
    // Attempt to verify the token using a utility function (usually JWT)
    const decoded = verifyToken(token) as JWTPayload;

    // Validate session is still active in database
    if (decoded.userSessionId) {
      try {
        const session = await validateAndUpdateSession(decoded.userSessionId);
        if (!session) {
          return c.json({
            success: false,
            error: 'SESSION_TERMINATED',
            message: 'Session has been terminated or expired',
            details: {
              sessionId: decoded.userSessionId,
              reason: 'Session not found or inactive in database'
            },
            actions: ['Login again to create a new session'],
            status: 401
          }, 401);
        }
      } catch (sessionError) {
        console.error("Session validation error:", sessionError);
        return c.json({
          success: false,
          error: 'SESSION_TERMINATED',
          message: 'Session validation failed',
          details: {
            sessionId: decoded.userSessionId,
            error: sessionError instanceof Error ? sessionError.message : String(sessionError)
          },
          status: 401
        }, 401);
      }
    }

    // Return success response with decoded payload
    return c.json({
      message: "Token is valid",
      payload: decoded,
    });
  } catch (error) {
    // Token is invalid, expired, or verification failed
    return c.json(
      {
        error: "Invalid or expired token",
        details: error instanceof Error ? error.message : String(error),
      },
      401
    );
  }
});

app.put("/signform/:id/sign", async (c: any) => {
  const id = c.req.param("id");
  const body = await c.req.json();

  console.log("id", id);
  console.log("body", body);

  try {
    // Validate required fields for PDF generation
    const requiredFields = ['formId', 'date', 'deviceDetails', 'employeeDetails', 'name', 'termsAndConditions'];
    for (const field of requiredFields) {
      if (!body[field]) {
        return c.json(
          {
            status: "error",
            message: `Missing required field: ${field}`,
            error: {
              code: 400,
              type: "BadRequest",
              details: `The field '${field}' is required for PDF generation.`,
            },
          },
          400
        );
      }
    }

    const result = await signFormSession(id, {
      formId: body.formId,
      date: body.date,
      deviceDetails: body.deviceDetails,
      employeeDetails: body.employeeDetails,
      name: body.name,
      signature: body.signature || null,
      termsAndConditions: body.termsAndConditions,
      adminSignature: body.adminSignature || null,
    });

    console.log("result", result);

    return c.json({
      status: "success",
      message: "Form signed successfully",
      data: result,
    });
  } catch (e: any) {
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while updating the sign form session.",
        },
      },
      500
    );
  }
});

app.get("/signform/:id", async (c: any) => {
  const { id } = c.req.param();
  console.log("id", id);

  try {
    const signFormSession = await retrieveSignFormSessionById(id);

    if (!signFormSession) {
      return c.json(
        {
          status: "error",
          message: "Sign form session not found",
          error: {
            code: 404,
            type: "NotFound",
            details: "The requested sign form session was not found.",
          },
        },
        404
      );
    }

    return c.json({
      status: "success",
      message: "Sign form session retrieved successfully",
      data: signFormSession,
    });
  } catch (e: any) {
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while retrieving the sign form session.",
        },
      },
      500
    );
  }
});

// auth routes
// Middleware to get user from JWT token
getUserMiddle(app);

app.post("/auth/signout", async (c: any) => {
  const user: JWTPayload = getUser(c);

  console.log("signOutHandler", { user });

  if (user === null) {
    console.log("User is null, cannot sign out");
    return c.json({ error: "Unauthorized" }, 401);
  }

  try {
    await deleteFromRedis(`user:${user.id}`);
    await signOut(user.id, user.userSessionId);

    deleteCookie(c, COOKIE_NAME, { path: "/" });
    return c.json({ message: "User signed out successfully" });
  } catch (error: any) {
    return c.json({ error: error.message }, 401);
  }
});

app.get("/auth/session", async (c: any) => {
  const user: JWTPayload = getUser(c);

  console.log("getUserSessionHandler", { user });

  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  try {
    const getUserFromRedis = await getFromRedis(`user:${user.id}`);

    if (!getUserFromRedis) {
      const userSession = await getUserSession(user.id);
      await saveToRedis(`user:${user.id}`, JSON.stringify(userSession), 60);
      return c.json({ ...userSession, tenant: user.tenant }, 200);
    }

    return c.json({ ...JSON.parse(getUserFromRedis), tenant: user.tenant }, 200);
  } catch (error: any) {
    return c.json({ error: error.message }, 401);
  }
});

// Employee status routes
app.route("/employee-statuses", employeeStatusRoutes);
// User routes
app.route("/user", userRoute);
// Tenant routes
app.route("/tenant", tenantRoute);
// Device routes
app.route("/device", deviceRoutes);
// Employee routes
app.route("/employee", employeeRoute);
// EmployeeDevice routes
app.route("/employeeDevice", employeeDeviceRoute);
// Signature routes
app.route("/signature", signFormSessionRoute);
// Department routes
app.route("/department", departmentRoute);

app.route("/notifications", notificationRoute);

app.route("/invitation", invitationRoute);

app.route("/email_provider", emailProviderRoute);

app.route("/storage", storageRoute);

// Session management routes
app.route("/sessions", sessionsRoute);

// AI assistant routes
app.route("/ai", aiRoute);

// Model Context Protocol (MCP) routes
app.route("/mcp", mcpRoute);

app.onError((err: unknown, c) => {
  let message = "An error occurred while processing the request.";
  let code = 500;
  let type = "InternalServerError";
  let details = "";

  if (err instanceof ApiException) {
    message = err.message;
    code = (err as ApiException).statusCode ?? 500;
    type = (err as ApiException).errorType ?? "InternalServerError";
    details = (err as ApiException).details ?? "";
  } else if (err instanceof Error) {
    message = err.message;
    details = err.stack ?? "";
  }

  return c.json(
    {
      status: "error",
      message,
      error: {
        code,
        type,
        details: details || "An error occurred while processing the request.",
      },
    },
    code as any
  );
});

app.notFound(notFoundHandler);

export default app;

serve(
  {
    fetch: app.fetch,
    port: PORT,
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
    console.log(
      `Swagger UI available at http://localhost:${info.port}/api/v1/docs`
    );
  }
);
