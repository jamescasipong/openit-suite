import { Hono } from "hono";
import { authMiddleware } from "../../src/middleware/authMiddleware.js";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";

import {
  createDepartment,
  deleteDepartment,
  getDepartmentById,
  getDepartments,
  updateDepartment,
} from "../../src/services/departmentServices.js";
import { getUser } from "../../src/utils/userState.js";

const departmentRoute = new Hono();

// Schema for department creation and updates
const departmentSchema = z.object({
  name: z.string().min(1, "Department name is required"),
  description: z.string().optional(),
});

// This route is used to retrieve all departments
departmentRoute.get("/", authMiddleware, async (c: any) => {
  const {tenantId} = getUser(c);
  const { pageIndex, pageSize } = c.req.query();

  try {
    const departments = await getDepartments(tenantId, parseInt(pageIndex), parseInt(pageSize));
    return c.json({
      status: "success",
      message: "Departments retrieved successfully",
      data: departments,
    });
  } catch (e: any) {
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while retrieving departments.",
        },
      },
      500
    );
  }
});

departmentRoute.get("/:id", async (c: any) => {
  const id = c.req.param("id");

  try {
    const department = await getDepartmentById(id);
    return c.json({
      status: "success",
      message: "Department retrieved successfully",
      data: department,
    });
  } catch (e: any) {
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while retrieving the department.",
        },
      },
      500
    );
  }
});
// This route is used to create a new department
departmentRoute.post("/", authMiddleware, zValidator('json', departmentSchema), async (c: any) => {
  const body = c.req.valid('json');
  const {tenantId} = getUser(c);

  try {
    const department = await createDepartment({...body, tenantId});
    return c.json({
      status: "success",
      message: "Department created successfully",
      data: department,
    });
  } catch (e: any) {
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while creating the department.",
        },
      },
      500
    );
  }
});


departmentRoute.put("/:id", authMiddleware, zValidator('json', departmentSchema), async (c: any) => {
    const id = c.req.param("id");
    const data = c.req.valid('json');
    
    try {
        // Verify the department exists and belongs to the tenant
        const {tenantId} = getUser(c);
        const existingDept = await getDepartmentById(id);
        
        if (!existingDept) {
            return c.json(
                {
                    status: "error",
                    message: "Department not found",
                    error: {
                        code: 404,
                        type: "NotFound",
                        details: "The requested department does not exist.",
                    },
                },
                404
            );
        }
        
        if (existingDept.tenantId !== tenantId) {
            return c.json(
                {
                    status: "error",
                    message: "Unauthorized",
                    error: {
                        code: 403,
                        type: "Forbidden",
                        details: "You don't have permission to update this department.",
                    },
                },
                403
            );
        }
        
        // Update with timestamp
        const updatedData = {
            ...data,
            updatedAt: new Date()
        };
        
        const department = await updateDepartment(id, updatedData);
        return c.json({
            status: "success",
            message: "Department updated successfully",
            data: department,
        });
    } catch (e: any) {
        return c.json(
            {
                status: "error",
                message: e.message,
                error: {
                    code: 500,
                    type: "InternalServerError",
                    details: "An error occurred while updating the department.",
                },
            },
            500
        );
    }
});


departmentRoute.delete("/:id", authMiddleware, async (c: any) => {
  const id = c.req.param("id");
  const {tenantId} = getUser(c);

  try {
    // Verify the department exists and belongs to the tenant
    const existingDept = await getDepartmentById(id);
    
    if (!existingDept) {
        return c.json(
            {
                status: "error",
                message: "Department not found",
                error: {
                    code: 404,
                    type: "NotFound",
                    details: "The requested department does not exist.",
                },
            },
            404
        );
    }
    
    if (existingDept.tenantId !== tenantId) {
        return c.json(
            {
                status: "error",
                message: "Unauthorized",
                error: {
                    code: 403,
                    type: "Forbidden",
                    details: "You don't have permission to delete this department.",
                },
            },
            403
        );
    }
    
    // Check if department has associated employees
    if (existingDept.employees && existingDept.employees.length > 0) {
        return c.json(
            {
                status: "error",
                message: "Department has employees",
                error: {
                    code: 400,
                    type: "BadRequest",
                    details: "You cannot delete a department that has employees. Please reassign employees first.",
                },
            },
            400
        );
    }
    
    const deletedDepartment = await deleteDepartment(id);
    return c.json({
      status: "success",
      message: "Department deleted successfully",
      data: deletedDepartment,
    });
  } catch (e: any) {
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while deleting the department.",
        },
      },
      500
    );
  }
});

export default departmentRoute;