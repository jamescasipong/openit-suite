import { Hono } from "hono";
import { getUser } from "../../src/utils/userState.js";
import {
  createEmployeeDevice,
  deleteEmployeeDevice,
  retrieveEmployeeDeviceById,
  retrieveEmployeeDevices,
  retrieveEmployeeDevicesByDeviceId,
  retrieveEmployeeDevicesByEmployeeId,
  updateEmployeeDevice,
} from "../../src/services/empDeviceServices.js";
import { createClient } from "@supabase/supabase-js";
import { ApiException } from "../exceptions/ApiException.js";
const employeeDeviceRoute = new Hono();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL as string;
const supabaseRole = process.env.NEXT_PUBLIC_ROLE as string;
const supabase = createClient(supabaseUrl, supabaseRole);

// Employee Devices Routes
employeeDeviceRoute.get("/", async (c: any) => {
  const pageIndex =
    c.req.query("pageIndex") !== undefined
      ? Number(c.req.query("pageIndex"))
      : undefined;
  const pageSize =
    c.req.query("pageSize") !== undefined
      ? Number(c.req.query("pageSize"))
      : undefined;

  const { tenantId } = getUser(c);

  try {
    const employees = await retrieveEmployeeDevices(
      tenantId,
      pageIndex,
      pageSize
    );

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

employeeDeviceRoute.get("/assigned", async (c: any) => {
  const pageIndex =
    c.req.query("pageIndex") !== undefined
      ? Number(c.req.query("pageIndex"))
      : undefined;
  const pageSize =
    c.req.query("pageSize") !== undefined
      ? Number(c.req.query("pageSize"))
      : undefined;
  const { tenantId } = getUser(c);
  try {
    const employees = await retrieveEmployeeDevices(
      tenantId,
      pageIndex,
      pageSize
    );

    // Filter out devices that are not assigned
    const assignedEmployees = employees.filter(
      (employee: any) => employee.status === "Assigned"
    );

    return c.json({
      status: "success",
      message: "Assigned employees retrieved successfully",
      data: assignedEmployees,
    });
  } catch (e: any) {
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while retrieving assigned employees.",
        },
      },
      500
    );
  }
});

employeeDeviceRoute.get("/device/:deviceId", async (c: any) => {
  const { deviceId } = c.req.param();
  const { tenantId } = getUser(c);

  try {
    const employee = await retrieveEmployeeDevicesByDeviceId(deviceId);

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
});

employeeDeviceRoute.get("/employee/:id", async (c: any) => {
  const { id } = c.req.param();
  const { tenantId } = getUser(c);
  try {
    const employee = await retrieveEmployeeDevicesByEmployeeId(id);
    console.log("employee", employee);

    if (!employee || employee.length === 0) {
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
    console.error("Error retrieving employee:", e);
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
          details: "An error occurred while retrieving the employee.",
        },
      },
      500
    );
  }
});

employeeDeviceRoute.get("/:id", async (c: any) => {
  const { id } = c.req.param();
  const { tenantId } = getUser(c);

  try {
    const employee = await retrieveEmployeeDeviceById(tenantId, id);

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
});

employeeDeviceRoute.post("/", async (c: any) => {
  const employee = c.req.json();
  const { tenantId } = getUser(c);

  try {
    const newEmployee = await createEmployeeDevice({ ...employee, tenantId });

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
          details: "An unexpected error occurred while creating the employee.",
        },
      },
      500
    );
  }
});

employeeDeviceRoute.put("/:id", async (c: any) => {
  const id = c.req.param("id");
  const employeeData = await c.req.json();

  try {
    const updatedEmployee = await updateEmployeeDevice(id, employeeData);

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
          details: "An unexpected error occurred while updating the employee.",
        },
      },
      500
    );
  }
});

employeeDeviceRoute.delete("/:id", async (c: any) => {
  const id = c.req.param("id");
  const { tenantId } = getUser(c);

  try {
    const employeeDevice = await retrieveEmployeeDeviceById(tenantId, id);

    if (!employeeDevice) {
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
    console.log("employeeDevice", employeeDevice);

    if (employeeDevice?.pdfUrl) {
      await supabase.storage
        .from("employee-pdfs")
        .remove([employeeDevice.pdfUrl]);
    }

    const deletedEmployee = await deleteEmployeeDevice(tenantId, id);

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
          details: "An unexpected error occurred while deleting the employee.",
        },
      },
      500
    );
  }
});

export default employeeDeviceRoute;
