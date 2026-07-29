import { Hono } from "hono";
import { authMiddleware } from "../../src/middleware/authMiddleware.js";
import {
  createEmployee,
  createEmployees,
  deleteEmployee,
  getAllEmployees,
  getEmployeeById,
  updateEmployee,
  resignEmployee
} from "../../src/services/employeeServices.js";
import prisma from "../../prisma/client.js";
import { getUser } from "../../src/utils/userState.js";

const employeeRoute = new Hono();
// Employee Routes
employeeRoute.get("/", async (c: any) => {
  const { pageIndex, pageSize } = c.req.query();
  const {tenantId} = getUser(c);

  const parsedPageIndex = pageIndex !== undefined ? parseInt(pageIndex as string, 10) : undefined;
  const parsedPageSize = pageSize !== undefined ? parseInt(pageSize as string, 10) : undefined;

  try {
    const employees = await getAllEmployees(tenantId, parsedPageIndex, parsedPageSize);

    console.log("employeeSusccess", employees);

    return c.json({
      status: "success",
      message: "Employees retrieved successfully",
      data: employees,
    });
  } catch (e: any) {
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while retrieving employees.",
        },
      },
      500
    );
  }
});

employeeRoute.get("/:id", async (c: any) => {
  const { id } = c.req.param();
  const {tenantId} = getUser(c);

  try {
    const employee = await getEmployeeById(id,tenantId);

    if (!employee) {
      return c.json(
        {
          status: "error",
          message: "Employee not found",
          error: {
            code: 404,
            type: "NotFound",
            details: "The requested employee was not found.",
          },
        },
        404
      );
    }

    return c.json({
      status: "success",
      message: "Employee retrieved successfully",
      data: employee,
    });
  } catch (e: any) {
    if (e instanceof Error) {
      return c.json(
        {
          status: "error",
          message: e.message,
          error: {
            code: 500,
            type: "InternalServerError",
            details: "An error occurred while retrieving the employee.",
          },
        },
        500
      );
    }
    return c.json(
      {
        status: "error",
        message: "An unexpected error occurred.",
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An unexpected error occurred.",
        },
      },
      500
    );
  }
});

employeeRoute.post("/", async (c: any) => {
  const employeeData = await c.req.json();
  const {tenantId} = getUser(c);

  console.log("tenantId", tenantId);
  console.log("employeeData", employeeData);

  try {
    const newEmployee = await createEmployee({...employeeData, tenantId});

    return c.json({
      status: "success",
      message: "Employee created successfully",
      data: newEmployee,
    });
  } catch (e: any) {
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while creating the employee.",
        },
      },
      500
    );
  }
});

// Route handler for bulk employee creation
employeeRoute.post("/bulk", async (c: any) => {
  const employeesData = await c.req.json();
  const {tenantId} = getUser(c);

  try {
    // Make sure employeesData is always treated as an array
    const dataArray = Array.isArray(employeesData) ? employeesData : [employeesData];
    
    // Add tenantId to each employee
    const employeesWithTenant = dataArray.map(employee => ({
      ...employee,
      tenantId
    }));
    
    // Use createMany for bulk insertion - much more efficient!
    const result = await createEmployees(employeesWithTenant);

    return c.json({
      status: "success",
      message: "Employees created successfully",
      data: { count: result.count },
    });
  } catch (e: any) {
    console.error("Bulk create error:", e);
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while creating the employees.",
        },
      },
      500
    );
  }
});

employeeRoute.put("/:id", async (c: any) => {
  const { id } = c.req.param();
  const employeeData = await c.req.json();
  console.log("employeeData", employeeData);

  try {
    let updatedEmployee;
    // Check if status is being updated to 'Resigned'
    if (
      employeeData.employeeStatusId &&
      typeof employeeData.employeeStatusId === "string"
    ) {
      // Fetch status name from DB
      const statusObj = await prisma.employeeStatus.findUnique({
        where: { id: employeeData.employeeStatusId },
      });
      if (statusObj?.status?.toLowerCase() === "resigned") {
        // Surrender devices using resignEmployee logic
        await resignEmployee(id);
        // Now update other properties
        updatedEmployee = await updateEmployee(id, employeeData);
      } else {
        updatedEmployee = await updateEmployee(id, employeeData);
      }
    } else {
      updatedEmployee = await updateEmployee(id, employeeData);
    }

    if (!updatedEmployee) {
      return c.json(
        {
          status: "error",
          message: "Employee not found",
          error: {
            code: 404,
            type: "NotFound",
            details: "The requested employee was not found.",
          },
        },
        404
      );
    }

    return c.json({
      status: "success",
      message: "Employee updated successfully",
      data: updatedEmployee,
    });
  } catch (e: any) {
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while updating the employee.",
        },
      },
      500
    );
  }
});

employeeRoute.delete("/:id", async (c: any) => {
  const { id } = c.req.param();

  try {
    // Surrender all devices before deleting employee
    await resignEmployee(id);
    const deletedEmployee = await deleteEmployee(id);

    if (!deletedEmployee) {
      return c.json(
        {
          status: "error",
          message: "Employee not found",
          error: {
            code: 404,
            type: "NotFound",
            details: "The requested employee was not found.",
          },
        },
        404
      );
    }

    return c.json({
      status: "success",
      message: "Employee deleted successfully",
      data: deletedEmployee,
    });
  } catch (e: any) {
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while deleting the employee.",
        },
      },
      500
    );
  }
});

export default employeeRoute;