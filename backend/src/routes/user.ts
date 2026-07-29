import { Hono } from "hono";
import { authMiddleware } from "../middleware/authMiddleware.js";
import {
  retrieveUsers,
  createUser,
  deleteUser,
  updateUser,
  retrieveUserById,
  updateUserPassword,
  sendTokenForResetPassword,
} from "../services/userServices.js";
import type { UserPayLoad } from "../types/jwt.js";
import { adminRoleMiddleware } from "../middleware/authorizeMiddleware.js";
import { getUser } from "../utils/userState.js";
import { ApiException } from "../exceptions/ApiException.js";

const userRoute = new Hono();

// User Routes
userRoute.get("/", async (c) => {
  try {
    const users = await retrieveUsers();

    return c.json({
      status: "success",
      message: "Users retrieved successfully",
      data: users,
    });
  } catch (e: any) {
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while retrieving users.",
        },
      },
      500
    );
  }
});

userRoute.post("/", authMiddleware, adminRoleMiddleware, async (c) => {
  const user = await c.req.json<UserPayLoad>();

  try {
    const newUser = await createUser(user);

    return c.json({
      status: "success",
      message: "User created successfully",
      data: newUser,
    });
  } catch (e: any) {
    return c.json(
      {
        status: "error",
        message: e.message,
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

userRoute.post("/:id/signature", async (c) => {
  const userId = getUser(c).id;
  const body = await c.req.json<{ signature: string }>();

  console.log("Updating signature for user:", userId, body.signature);

  try {
    const updatedUser = await updateUser(userId, {
      signatureUrl: body.signature,
    });

    return c.json({
      status: "success",
      message: "Signature updated successfully",
      data: updatedUser,
    });
  } catch (e: any) {
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while updating user signature.",
        },
      },
      500
    );
  }
});

userRoute.get("/my-signature", authMiddleware, async (c) => {
  const userId = getUser(c).id;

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

userRoute.post("/change-password", authMiddleware, async (c) => {
  const userId = getUser(c).id;
  const user = await c.req.json<{
    currentPassword: string;
    newPassword: string;
  }>();

  try {
    const updatedUser = await updateUserPassword(userId, {
      currentPassword: user.currentPassword,
      newPassword: user.newPassword,
    });

    return c.json({
      status: "success",
      message: "User password changed successfully",
      data: updatedUser,
    });
  } catch (e: any) {
    if (e instanceof ApiException) {
      return c.json(
        {
          status: "error",
          message: e.message,
          error: {
            code: e.statusCode,
            type: e.errorType,
            details: e.details,
          },
        },
        e.statusCode as any
      );
    }
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while changing user password.",
        },
      },
      500
    );
  }
});

userRoute.put("/:id", authMiddleware, adminRoleMiddleware, async (c) => {
  const userId = c.req.param("id");
  const user = await c.req.json<UserPayLoad>();

  try {
    const updatedUser = await updateUser(userId, user);

    return c.json({
      status: "success",
      message: "User updated successfully",
      data: updatedUser,
    });
  } catch (e: any) {
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while updating user.",
        },
      },
      500
    );
  }
});

userRoute.get("/:id", authMiddleware, async (c) => {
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
      message: "User retrieved successfully",
      data: user,
    });
  } catch (e: any) {
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while retrieving user.",
        },
      },
      500
    );
  }
});

/**
 * Request a password reset email to be sent to the authenticated user
 * POST /user/request-password-reset
 */
userRoute.post("/request-password-reset", authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    await sendTokenForResetPassword(user.email);
    
    return c.json({
      status: "success",
      message: "Password reset email sent successfully",
    });
  } catch (e: any) {
    if (e instanceof ApiException) {
      return c.json(
        {
          status: "error",
          message: e.message,
          error: {
            code: e.statusCode,
            type: e.errorType,
            details: e.details,
          },
        },
        e.statusCode as any
      );
    }
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while requesting password reset.",
        },
      },
      500
    );
  }
});

export default userRoute;
