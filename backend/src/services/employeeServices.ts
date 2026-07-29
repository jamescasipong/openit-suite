import prisma from "../../prisma/client.js";
import type { Employee } from "@prisma/client";
import {getEmployeeStatuses} from "./employeeStatusServices.js"


export const getAllEmployees = async (
  tenantId: string,
  pageIndex?: number,
  pageSize?: number
): Promise<Employee[]> => {
  console.log("tenantId", tenantId);

  const isPaginated = pageIndex != null && pageSize != null;

  const query: any = {
    where: {
      tenantId,
    },
    orderBy: {
      createdAt: "desc",
    },
    include: {
      department: true,
      employeeStatus: true,
      employeeDevices: {
        where: { isDeleted: false }
      },
      device: true,
    },
  };

  if (isPaginated){
    if (pageIndex === 0) {
      pageIndex = 1;
    }

    if (pageIndex < 1 || pageSize < 1) {
      throw new Error("pageIndex and pageSize must be positive integers if provided.");
    }

    query.take = pageSize;
    query.skip = (pageIndex - 1) * pageSize;
  };

  const employees = await prisma.employee.findMany(query);

  console.log("employees", employees);

  return employees;
};

export const getEmployeeById = async (
  employeeId: string,
  tenantId: string
): Promise<Employee | null> => {
  return await prisma.employee.findUnique({
    where: { id: employeeId, tenantId },
    include: {
      tenant: true,
      department: true,
      employeeStatus: true,
      device: true,
      employeeDevices: {
        where: { isDeleted: false }
      },
    },
  });
};

export const createEmployee = async (employee: any): Promise<Employee> => {
  console.log("employee: creating", employee);

  // Check for existing employee with same email
  const existing = await prisma.employee.findFirst({
    where: {
      email: employee.email,
      tenantId: employee.tenantId,
    },
  });

  if (existing) {
    // If employee is deleted, allow creation
    if (existing.isDeleted) {
      // Optionally, you could restore the old record instead of creating a new one
      return await prisma.employee.create({
        data: {
          ...employee,
        },
      });
    } else {
      throw new Error("An active employee with this email already exists.");
    }
  }

  return await prisma.employee.create({
    data: {
      ...employee,
    },
  });
};

export const createEmployees = async (employees: any) => {
  return await prisma.employee.createMany({
    data: employees,
    skipDuplicates: false, // Skip duplicates
  });
};

export const updateEmployee = async (
  employeeId: string,
  employee: Partial<Employee> & { departmentId?: string }
): Promise<Employee> => {
  console.log("employeeId: updating", employeeId);
  console.log("employee: updating", employee);

  const { name, email, hiredDate, departmentId, position } = employee;

  const updateData: any = {
    name,
    hiredDate: hiredDate ? new Date(hiredDate) : null,
    department: departmentId ? { connect: { id: departmentId } } : undefined,
    email: email ? email : null,
    updatedAt: new Date(),
    position,
    employeeStatus: employee.employeeStatusId
      ? { connect: { id: employee.employeeStatusId } }
      : undefined,
  };

  return await prisma.employee.update({
    where: { id: employeeId },
    data: updateData,
  });
};

export const deleteEmployee = async (employeeId: string): Promise<Employee> => {
  const device = await prisma.device.updateMany({
    where: { employeeId },
    data: {
      status: "Available",
      assignedAt: null,
      employeeId: null,
    },
  });

  console.log("employeeId: deleting", employeeId);
  return await prisma.employee.delete({
    where: { id: employeeId },
  });
};
export const resignEmployee = async (employeeId: string) => {
  const transaction = await prisma.$transaction(async (prisma) => {
    const employeeStatus = await prisma.employeeStatus.findFirst({
      where: { status: "Resigned" },
    });

    if (!employeeStatus) {
      throw new Error("Resigned status not found");
    }

    const updatedEmployee = await prisma.employee.update({
      where: { id: employeeId },
      data: {
        employeeStatus: { connect: { id: employeeStatus.id } },
      },
    });

    const employeeDevices = await prisma.employeeDevices.updateMany({
      where: { employeeId },
      data: {
        status: "Surrendered",
        surrenderedAt: new Date(),
        reasonForSurrender: "Employee resigned",
      },
    });
    
    const updatedDevice = await prisma.device.updateMany({
      where: { employeeId },
      data: {
        status: "Available",
        assignedAt: null,
        employeeId: null,
      },
    });

    console.log("employeeId: resigning", employeeId);
    
    return updatedEmployee;
  });

  return transaction;
};
