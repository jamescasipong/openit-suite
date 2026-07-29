import { Hono } from "hono";
import { authMiddleware } from "../../src/middleware/authMiddleware.js";
import {
  addOrUpdateEmailToTenant,
  getEmailProviderByTenantId,
  deleteEmailProviderByTenantId,
} from "../../src/services/tenantServices.js";
import { ApiException } from "../exceptions/ApiException.js";
import { getUser } from "../utils/userState.js";

const emailProviderRoute = new Hono();

// Email Provider Routes
emailProviderRoute.get("/", async (c: any) => {
  const { tenantId } = getUser(c);

  try {
    const emailProvider = await getEmailProviderByTenantId(tenantId);

    if (!emailProvider) {
      return c.json({
        status: "success",
        message: "No email provider configured for this tenant",
        data: null,
      });
    }

    return c.json({
      status: "success",
      message: "Email provider retrieved successfully",
      data: emailProvider,
    });
  } catch (e: any) {
    if (e instanceof ApiException) {
      return c.json(
        {
          status: "error",
          message: e.message,
          error: {
            code: e.statusCode,
            details: e.details,
          },
        },
        e.statusCode
      );
    }

    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while retrieving the email provider.",
        },
      },
      500
    );
  }
});

emailProviderRoute.post("/", async (c: any) => {
  const { tenantId } = getUser(c)
  const emailBody = await c.req.json() as {
    email: string;
    appPassword: string;
    smtpHost: string;
    smtpPort: number;
    secure: boolean;
    provider?: string; // Optional, set default below if not provided
  };
  console.log("Email Body:", emailBody);
  try {
    await addOrUpdateEmailToTenant(tenantId, emailBody);
    return c.json({
      status: "success",
      message: "Email provider added successfully",
    });
  } catch (e: any) {
    console.error("Error adding email provider:", e);
    if (e instanceof ApiException) {
      return c.json(
        {
          status: "error",
          message: e.message,
          error: {
            code: e.statusCode,
            details: e.details,
          },
        },
        e.statusCode
      );
    }

    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while adding the email provider.",
        },
      },
      500
    );
  }
});

emailProviderRoute.delete("/", async (c: any) => {
  const { tenantId } = getUser(c);

  try {
    await deleteEmailProviderByTenantId(tenantId);
    return c.json({
      status: "success",
      message: "Email provider deleted successfully",
    });
  } catch (e: any) {
    console.error("Error deleting email provider:", e);
    if (e instanceof ApiException) {
      return c.json(
        {
          status: "error",
          message: e.message,
          error: {
            code: e.statusCode,
            details: e.details,
          },
        },
        e.statusCode
      );
    }

    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while deleting the email provider.",
        },
      },
      500
    );
  }
});

export default emailProviderRoute;