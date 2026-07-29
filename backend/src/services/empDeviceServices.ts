import prisma from "../../prisma/client.js";
import { validate as isUUID } from "uuid";
import PrismaPkg, { type EmployeeDevices, type SignFormSession } from "@prisma/client";
const Prisma = (PrismaPkg as any).Prisma || PrismaPkg;

import { StorageService } from "./storageService.js";

type CreateDevice = Omit<EmployeeDevices, "id" | "createdAt" | "updatedAt">;
type UpdateDevice = Partial<CreateDevice>;

export const retrieveEmployeeDeviceById = async (
  tenantId: string,
  deviceId: string
) => {
  // Validate the deviceId
  if (!isUUID(deviceId)) {
    throw new Error("Invalid device ID format");
  }

  const device = await prisma.employeeDevices.findUnique({
    where: { id: deviceId, tenantId },
    include: {
      employee: {
        include: {
          department: true,
        },
      },
      device: true,
      SignFormSession: {
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  if (!device) {
    throw new Error("Device not found");
  }

  return device;
};

export const retrieveEmployeeDevices = async (
  tenantId: string,
  pageIndex?: number,
  pageSize?: number
) => {
  const device = await prisma.employeeDevices.findMany({
    where: { tenantId },
    include: {
      employee: {
        include: {
          department: true,
        },
      },
      device: true,
    },
    skip: pageIndex && pageSize ? (pageIndex - 1) * pageSize : undefined,
    take: pageSize,
  });

  return device;
};

export const retrieveEmployeeDevicesByEmployeeId = async (
  employeeId: string,
  pageIndex?: number,
  pageSize?: number
) => {
  // Validate the employeeId
  if (!isUUID(employeeId)) {
    throw new Error("Invalid employee ID format");
  }

  const devices = await prisma.employeeDevices.findMany({
    where: { employeeId },
    include: {
      employee: {
        include: {
          department: true,
        },
      },
      device: true,
      SignFormSession: true,
    },
    skip: pageIndex && pageSize ? (pageIndex - 1) * pageSize : undefined,
    take: pageSize,
    orderBy: {
      assignedAt: "desc",
    },
  });

  if (!devices) {
    throw new Error("Devices not found");
  }

  return devices;
};

export const createEmployeeDevice = async (device: CreateDevice, context?: {
  onDeviceCreated: (device: EmployeeDevices) => Promise<void>;
}) => {
  const newDevice = await prisma.employeeDevices.create({
    data: device,
  });

  if (!newDevice) {
    throw new Error("Error creating device. Please try again.");
  }

  await context?.onDeviceCreated(newDevice);

  return newDevice;
};

export const retrieveEmployeeDevicesByDeviceId = async (deviceId: string) => {
  // Validate the deviceId
  if (!isUUID(deviceId)) {
    throw new Error("Invalid device ID format");
  }

  const devices = await prisma.employeeDevices.findMany({
    where: { deviceId: deviceId },
    include: {
      employee: {
        include: {
          department: true,
        },
      },
      device: true,
      SignFormSession: true,
    },
    orderBy: {
      assignedAt: "desc",
    },
  });

  if (!devices) {
    throw new Error("Devices not found");
  }

  return { ...devices[0], SignFormSession: devices[0].SignFormSession[0] };
};

interface AssignDeviceParams {
  deviceId: string;
  employeeId: string;
  tenantId: string;
  context?: {
    onAssign?: (device: EmployeeDevices, signFormSession: SignFormSession) => Promise<void>;
  };
}

export const assignEmployeeDevice = async ({
  deviceId,
  employeeId,
  tenantId,
  context,
}: AssignDeviceParams) => {
  return prisma.$transaction(async (prisma) => {
    try {
      const deviceExists = await prisma.employeeDevices.findUnique({
        where: { id: deviceId, employeeId },
      });

      if (deviceExists) {
        throw new Error("Device already assigned to this employee");
      }

      const newEmployeeDevice = await prisma.employeeDevices.create({
        data: {
          tenantId,
          deviceId,
          employeeId,
          status: "Pending",
          assignedBy: employeeId,
        },
      });

      let signForm = await prisma.signFormSession.create({
        data: {
          employeeDeviceId: newEmployeeDevice.id,
          tenantId,
          formId: crypto.randomUUID(), // Generate a unique sessionId
        },
      });

      if (context?.onAssign) {
        await context.onAssign(newEmployeeDevice, signForm);
      }
      return newEmployeeDevice;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === "P2002") {
          console.log("P2002", error);
          throw new Error("Device already assigned to this employee");
        }
        if (error.code === "P2025") {
          console.log("P2025", error);
          throw new Error("Device not found");
        }
        if (error.code === "P2003") {
          console.log("P2003", error);
          throw new Error("Employee not found");
        }
      }
      throw new Error("Error updating device status. Please try again.");
    }
  });
};

export const updateEmployeeDevice = async (
  deviceId: string,
  device: UpdateDevice
) => {
  const updatedDevice = await prisma.employeeDevices.update({
    where: { id: deviceId },
    data: { ...device, updatedAt: new Date() },
  });

  if (!updatedDevice) {
    throw new Error("No device found to update");
  }
};

export const deleteEmployeeDevice = async (
  tenantId: string,
  deviceId: string
) => {
  // Will hold the pdfUrl after successful transaction
  let pdfUrlToDelete = "";

  const transaction = await prisma.$transaction(async (prisma) => {
    const empDevice = await prisma.employeeDevices.findUnique({
      where: { id: deviceId, tenantId },
    });

    if (!empDevice) {
      throw new Error("Device not found");
    }

    // Set the pdf URL after verifying empDevice exists
    pdfUrlToDelete = empDevice.pdfUrl || "";

    await prisma.device.update({
      where: { id: empDevice.deviceId },
      data: { status: "Available", employeeId: null, assignedAt: null },
    });

    await prisma.employeeDevices.delete({
      where: { id: deviceId },
    });

    return empDevice;
  });

  // Only delete the file if pdfUrl exists and transaction succeeded
  if (pdfUrlToDelete) {
    await StorageService.deleteFile(pdfUrlToDelete);
  }

  return transaction;
};

