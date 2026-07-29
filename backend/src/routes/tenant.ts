import { Hono } from "hono";
import { authMiddleware } from "../../src/middleware/authMiddleware.js";
import {
  createTenant,
  deleteTenant,
  retrieveTenants,
  updateTenant,
  getTenantById,
} from "../../src/services/tenantServices.js";

const tenantRoute = new Hono();

// Tenant Routes
tenantRoute.get("/", async (c) => {
  try {
    const tenants = await retrieveTenants();

    return c.json({
      status: "success",
      message: "Tenants retrieved successfully",
      data: tenants,
    });
  } catch (e: any) {
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while retrieving tenants.",
        },
      },
      500
    );
  }
});

tenantRoute.get("/:id", async (c) => {
  const { id } = c.req.param();

  try {
    const tenant = await getTenantById(id);

    if (!tenant) {
      return c.json(
        {
          status: "error",
          message: "Tenant not found",
          error: {
            code: 404,
            type: "NotFound",
            details: "The requested tenant was not found.",
          },
        },
        404
      );
    }

    return c.json({
      status: "success",
      message: "Tenant retrieved successfully",
      data: tenant,
    });
  } catch (e: any) {
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while retrieving tenant.",
        },
      },
      500
    );
  }
});

tenantRoute.post("/", async (c) => {
  const tenant = await c.req.json();
  try {
    const newTenant = await createTenant(tenant);

    return c.json({
      status: "success",
      message: "Tenant created successfully",
      data: newTenant,
    });
  } catch (e: any) {
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while creating tenant.",
        },
      },
      500
    );
  }
});

tenantRoute.put("/:id", authMiddleware, async (c) => {
  const { id } = c.req.param();
  const tenant = await c.req.json();

  try {
    const updatedTenant = await updateTenant(id, tenant);

    return c.json({
      status: "success",
      message: "Tenant updated successfully",
      data: updatedTenant,
    });
  } catch (e: any) {
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while updating tenant.",
        },
      },
      500
    );
  }
});

tenantRoute.delete("/:id", authMiddleware, async (c) => {
  const { id } = c.req.param();

  try {
    await deleteTenant(id);

    return c.json({
      status: "success",
      message: "Tenant deleted successfully",
    });
  } catch (e: any) {
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while deleting tenant.",
        },
      },
      500
    );
  }
});

export default tenantRoute;
