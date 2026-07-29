import prisma from "../../prisma/client.js";
import { validate as isUUID } from "uuid"; // Import a UUID validation library
import PrismaPkg, { type Device } from "@prisma/client";
const Prisma = (PrismaPkg as any).Prisma || PrismaPkg;


export const retrieveDeviceById = async (deviceId: string) => {
  // Validate the deviceId
  if (!isUUID(deviceId)) {
    throw new Error("Invalid device ID format");
  }

  const device = await prisma.device.findUnique({
    where: { id: deviceId },
    include: {
      employee: {
        include: {
          department: true,
        },
      },
      employeeDevices: {
        orderBy: { createdAt: "desc" },
        include: {
          employee: true,
        },
      },
    },
  });

  if (!device) {
    throw new Error("Device not found");
  }

  return device;
};

export const retrieveDeviceByEmployeeId = async (employeeId: string) => {
  // Validate the employeeId
  if (!isUUID(employeeId)) {
    throw new Error("Invalid employee ID format");
  }

  const device = await prisma.employeeDevices.findFirst({
    orderBy: { createdAt: "desc" },
    where: { employeeId },
  });

  if (!device) {
    throw new Error("Device not found for this employee");
  }

  return device;
}

export const retrieveDevices = async (
  tenantId: string,
  indexes: { pageIndex?: number; pageSize?: number },
  dateRange?: { startDate?: Date; endDate?: Date }
) => {
  let { pageIndex, pageSize } = indexes;
  let { startDate, endDate } = dateRange || {};

  const query: any = {
    where: {
      tenantId,
      ...(startDate || endDate
        ? {
            assignedAt: {
              gte: startDate || new Date("1970-01-01"),
              lte: endDate || new Date(),
            },
          }
        : {}),
    },
    include: {
      employee: {
        include: {
          department: true,
        },
      },
      employeeDevices: {
        orderBy: { createdAt: "desc" },
        include: {
          employee: {
            include: {
              department: true,
            },
          },
        },
      },
    },
    orderBy: {
      assignedAt: "asc",
    },
  };

  // ✅ Apply pagination ONLY if both pageIndex and pageSize are provided
  const isPaginated = pageSize != null && pageIndex != null;

  if (isPaginated) {
    // Normalize: treat pageIndex = 0 as page 1
    if (pageIndex === 0) {
      pageIndex = 1;
    }

    // Prevent negative or zero values
    if (pageIndex < 1 || pageSize < 1) {
      throw new Error("pageIndex and pageSize must be positive integers if provided.");
    }

    query.take = pageSize;
    query.skip = (pageIndex - 1) * pageSize;
  }

  const devices = await prisma.device.findMany(query);

  // Post-processing status correction
  for (const device of devices) {
    if (device.status === "Assigned" && device.assignedAt == null) {
      await prisma.device.update({
        where: { id: device.id },
        data: {
          status: "Available",
          assignedAt: null,
        },
      });
      device.status = "Available";
    }

    if (device.status === "Available" && device.assignedAt != null) {
      await prisma.device.update({
        where: { id: device.id },
        data: {
          status: "Assigned",
          assignedAt: new Date(),
        },
      });
      device.status = "Assigned";
    }
  }

  return devices;
};


export const retrieveAvailableDevices = async  (tenantId: string)=> {
  const devices = await prisma.device.findMany({
    where: {
      tenantId: tenantId,
      status: "Available",
    },
    include: {
      employeeDevices: true,
    }
  });

  // const newDevices = devices.filter((device) => {
  //   const hasNoEmployeeDevices = device.employeeDevices.length === 0 || device.employeeDevices == null;

  //   return hasNoEmployeeDevices;
  // });

  return devices;
}

export const createDevice = async (device: any) => {
  const newDevice = await prisma.device.create({
    data: device,
  });

  if (!newDevice) {
    throw new Error("Error creating device. Please try again.");
  }

  return newDevice;
};

export const createDevices = async (devices: any) => {
  try {
    return await prisma.device.createMany({
      data: devices,
      skipDuplicates: false
    })
  }
  catch(err){
    throw err;
  }
};

export const updateDevice = async (deviceId: string, device: any) => {
  try {
    const updatedDevice = await prisma.device.update({
      where: { id: deviceId },
      data:
        device.status === "Available"
          ? { ...device, employeeId: null, assignedAt: null }
          : device.status === "Retired"
            ? { ...device, employeeId: null, assignedAt: null }
            : { ...device },
    });

    if (device.status === "Available" || device.status === "Retired") {
      // If the device is set to Available or Retired, we also need to update the employeeDevices table
      await prisma.employeeDevices.updateMany({
        where: { deviceId },
        data: {
          status: "Surrendered",
          surrenderedAt: new Date(),
          reasonForSurrender: "Device updated to Available/Retired",
        },
      });

      
    }
    // If the device is updated, it will be returned, so no need for an additional check.
    return updatedDevice;
    
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2025') {
        // Prisma error code 'P2025' means no records were found to update.
        throw new Error('No device found to update');
      }
      // Other known errors from Prisma can be handled here (like constraint violations, etc.)
    }
    // For any unexpected errors, rethrow it or handle it as needed.
    throw new Error('An error occurred while updating the device');
  }
};

export const deleteDevice = async (deviceId: string) => {
  const deletedDevice = await prisma.device.delete({
    where: { id: deviceId },
  });

  if (!deletedDevice) {
    throw new Error("No device found to delete");
  }
};


export const surrenderDevice = async (deviceId: string, reasonForSurrender?: string) => {
  const transaction = await prisma.$transaction(async (prisma) => {
    const device = await prisma.device.findUnique({
      where: { id: deviceId },
    });

    if (!device) {
      throw new Error("Device not found");
    }

    if (device.status === "Available" || device.employeeId == null) {
      throw new Error("Device is already available or not assigned to any employee");
    }

    const employeeDevice = await prisma.employeeDevices.updateMany({
      where: { deviceId, employeeId: device.employeeId},
      data: {
        status: "Surrendered",
        reasonForSurrender: reasonForSurrender || "No reason provided",
        surrenderedAt: new Date(),
      },
    });

    const updatedDevice = await prisma.device.update({
      where: { id: deviceId },
      data: {
        status: "Available",
        assignedAt: null,
        employeeId: null,
      },
    });

    return { updatedDevice, employeeDevice };
  });

  return transaction;
}