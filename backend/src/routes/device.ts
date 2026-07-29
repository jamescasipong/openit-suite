import { Hono } from "hono";
import { authMiddleware } from "../../src/middleware/authMiddleware.js";
import {
  createDevice,
  createDevices,
  deleteDevice,
  // ...existing code...
  retrieveAvailableDevices,
  retrieveDeviceById,
  retrieveDevices,
  surrenderDevice,
  updateDevice,
} from "../../src/services/deviceServices.js";
import { getUser } from "../../src/utils/userState.js";
import { setCookie } from "hono/cookie";
import { assignEmployeeDevice } from "../../src/services/empDeviceServices.js";

const deviceRoute = new Hono();

deviceRoute.get("/available", async (c: any) => {
  console.log("available devices");
  const { tenantId } = getUser(c);

  try {
    const assignedDevice = await retrieveAvailableDevices(tenantId);
    return c.json({
      status: "success",
      message: "Device retrieved successfully",
      data: assignedDevice,
    });
  } catch (e: any) {
    if (e.message === "No device found to retrieve") {
      return c.json(
        {
          status: "error",
          message: e.message,
          error: {
            code: 404,
            type: "NotFound",
            details: "The device with the specified ID was not found.",
          },
        },
        404
      );
    }

    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An unexpected error occurred while retrieving the device.",
        },
      },
      500
    );
  }
});

deviceRoute.put("/:id/surrender", async (c: any) => {
  const id = c.req.param("id");
  const body = await c.req.json();

  const { reasonForSurrender } = body;

  try {
    const surrendender = await surrenderDevice(id, reasonForSurrender);

    return c.json({
      status: "success",
      message: "Device surrendered successfully",
      data: surrendender,
    });
  } catch (error: any) {
    return c.json(
      {
        status: "error",
        message: error.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details:
            "An unexpected error occurred while surrendering the device.",
        },
      },
      500
    );
  }
});

// This route is used to retrieve a device by its ID
// It requires authentication and returns the device details if found
deviceRoute.get("/:id", async (c: any) => {
  const id = c.req.param("id");

  try {
    const device = await retrieveDeviceById(id);

    return c.json({
      status: "success",
      message: "Device retrieved successfully",
      data: device,
    });
  } catch (e: any) {
    if (e.message === "Device not found") {
      return c.json(
        {
          status: "error",
          message: e.message,
          error: {
            code: 404,
            type: "NotFound",
            details: "The device with the specified ID was not found.",
          },
        },
        404
      );
    }
    if (e.message === "Invalid device ID format") {
      return c.json(
        {
          status: "error",
          message: e.message,
          error: {
            code: 400,
            type: "BadRequest",
            details: "The device ID provided is not in a valid UUID format.",
          },
        },
        400
      );
    }
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An unexpected error occurred while retrieving the device.",
        },
      },
      500
    );
  }
});

// This route is used to retrieve all devices
// It requires authentication and supports pagination through query parameters
deviceRoute.get("/", async (c: any) => {
  try {
    const { pageIndex, pageSize, startDate, endDate } = c.req.query();
    const { tenantId } = getUser(c);

    // Parse pagination params if provided
    const parsedPageIndex = pageIndex !== undefined ? parseInt(pageIndex as string, 10) : undefined;
    const parsedPageSize = pageSize !== undefined ? parseInt(pageSize as string, 10) : undefined;

    // Parse date range params if provided
    const parsedStartDate = startDate ? new Date(startDate as string) : undefined;
    const parsedEndDate = endDate ? new Date(endDate as string) : undefined;

    // Call retrieveDevices with optional pagination and date range
    const devices = await retrieveDevices(
      tenantId,
      {
        pageIndex: parsedPageIndex,
        pageSize: parsedPageSize,
      },
      {
        startDate: parsedStartDate,
        endDate: parsedEndDate,
      }
    );

    return c.json({
      status: "success",
      message: "Devices retrieved successfully",
      data: devices,
    });
  } catch (e: any) {
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An unexpected error occurred while retrieving the devices.",
        },
      },
      500
    );
  }
});


deviceRoute.post("/", async (c: any) => {
  const body = await c.req.json();
  const { tenantId } = getUser(c); // Assuming tenantId is available in the request
  console.log("body", body);

  try {
    const device = await createDevice({ ...body, tenantId });
    return c.json({
      status: "success",
      message: "Device created successfully",
      data: device,
    });
  } catch (e: any) {
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An unexpected error occurred while creating the device.",
        },
      },
      500
    );
  }
});

deviceRoute.post("/bulk", async(c: any) => {
  const devicesData = await c.req.json();
  const {tenantId} = getUser(c);
  const dataArray = Array.isArray(devicesData) ? devicesData : [devicesData];

  const devicesDataWithTenant = dataArray.map((deviceData: any) => ({
    ...deviceData, tenantId
  }));

  try {
    const bulkDevices = await createDevices(devicesDataWithTenant)

    return c.json({
      status: "success",
      message: "Devices created successfully",
    });
  }
  catch(e: any){
    return c.json({
      status: "error",
      message: e.message,
      error: {
        code: 500,
        type: "InternalServerError",
        details: "An unexpected error occurred while creating the device."
      }
    })
  }
});

deviceRoute.delete("/:id", authMiddleware, async (c: any) => {
  const id = c.req.param("id");
  try {
    const deletedDevice = await deleteDevice(id);
    return c.json({
      status: "success",
      message: "Device deleted successfully",
      data: deletedDevice,
    });
  } catch (e: any) {
    if (e.message === "No device found to delete") {
      return c.json(
        {
          status: "error",
          message: e.message,
          error: {
            code: 404,
            type: "NotFound",
            details: "The device with the specified ID was not found.",
          },
        },
        404
      );
    }

    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An unexpected error occurred while deleting the device.",
        },
      },
      500
    );
  }
});

deviceRoute.put("/:id", async (c: any) => {
  const id = c.req.param("id");

  console.log("id", id);
  const device = c.req.json();
  try {
    const updatedDevice = await updateDevice(id, device);
    return c.json({
      status: "success",
      message: "Device updated successfully",
      data: updatedDevice,
    });
  } catch (e: any) {
    if (e.message === "No device found to update") {
      return c.json(
        {
          status: "error",
          message: e.message,
          error: {
            code: 404,
            type: "NotFound",
            details: "The device with the specified ID was not found.",
          },
        },
        404
      );
    }

    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An unexpected error occurred while updating the device.",
        },
      },
      500
    );
  }
});

deviceRoute.post("/:deviceId/assign/", async (c: any) => {
  const { deviceId } = c.req.param();
  const { tenantId } = getUser(c); // Assuming tenantId is available in the request
  const { employeeId } = await c.req.json();
  const body = { employeeId, tenantId } as {
    employeeId: string;
    tenantId: string;
  };
  try {
    const assignedDevice = await assignEmployeeDevice({ deviceId, ...body });
    return c.json({
      status: "success",
      message: "Device assigned successfully",
      data: assignedDevice,
    });
  } catch (e: any) {
    if (e.message === "Device already assigned to this employee") {
      return c.json(
        {
          status: "error",
          message: e.message,
          error: {
            code: 409,
            type: "Conflict",
            details: "The device is already assigned to this employee.",
          },
        },
        409
      );
    }

    if (e.message === "No device found to assign") {
      return c.json(
        {
          status: "error",
          message: e.message,
          error: {
            code: 404,
            type: "NotFound",
            details: "The device with the specified ID was not found.",
          },
        },
        404
      );
    }

    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An unexpected error occurred while assigning the device.",
        },
      },
      500
    );
  }
});

deviceRoute.get("/:employeeId/employee", async (c: any) => {
  const { employeeId } = c.req.param();
  try {
    const assignedDevice = await retrieveDeviceById(employeeId);
    return c.json({
      status: "success",
      message: "Device retrieved successfully",
      data: assignedDevice,
    });
  } catch (e: any) {
    if (e.message === "No device found to retrieve") {
      return c.json(
        {
          status: "error",
          message: e.message,
          error: {
            code: 404,
            type: "NotFound",
            details: "The device with the specified ID was not found.",
          },
        },
        404
      );
    }

    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An unexpected error occurred while retrieving the device.",
        },
      },
      500
    );
  }
});

export default deviceRoute;
