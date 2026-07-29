import prisma from "../../prisma/client.js";
import type { Deparment } from "@prisma/client";

export const createDepartment = async (createDTO: any) => {
  try {
    const department = await prisma.deparment.create({
      data: {...createDTO, updatedAt: null},
    });
    return department;
  } catch (error) {
    console.error("Error creating department:", error);
    throw new Error("Failed to create department");
  }
};

export const getDepartments = async (
  tenantId: string,
  pageIndex?: number,
  pageSize?: number
) => {
  try {
    const query: any = {
      where: {
        tenantId,
      },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        employees: {
          select: {
            id: true,
          },
        },
      },
    };

    const validPageIndex = typeof pageIndex === "number" && !isNaN(pageIndex);
    const validPageSize = typeof pageSize === "number" && !isNaN(pageSize);

    if (validPageIndex && validPageSize) {
      query.skip = (pageIndex - 1) * pageSize;
      query.take = pageSize;
    }

    const departments = await prisma.deparment.findMany(query);
    
    // Transform the result to include employeeCount
    const transformedDepartments = departments.map(dept => {
      const { employees, ...restDept } = dept as any;
      return {
        ...restDept,
        employeeCount: employees ? employees.length : 0
      };
    });
    
    return transformedDepartments;
  } catch (err:any) {
    console.error("Failed to get departments:", err);
    throw {
      status: "error",
      message: "An error occurred while retrieving departments.",
      error: {
        code: 500,
        type: "InternalServerError",
        details: err.message,
      },
    };
  }
};



export const getDepartmentById = async (id: string) => {
  try {
    const department = await prisma.deparment.findUnique({
      where: { id },
      include: {
        employees: {
          select: {
            id: true,
          },
        },
      },
    });
    return department;
  } catch (error) {
    console.error("Error fetching department:", error);
    throw new Error("Failed to fetch department");
  }
};

export const updateDepartment = async (id: string, data: any) => {
  try {
    const department = await prisma.deparment.update({
      where: { id },
      data,
    });
    return department;
  } catch (error) {
    console.error("Error updating department:", error);
    throw new Error("Failed to update department");
  }
};

export const deleteDepartment = async (id: string) => {
  try {
    // Check if department has employees
    const departmentWithEmployees = await prisma.deparment.findUnique({
      where: { id },
      include: {
        employees: true,
      },
    });

    if (!departmentWithEmployees) {
      throw new Error("Department not found");
    }

    if (departmentWithEmployees.employees && departmentWithEmployees.employees.length > 0) {
      throw new Error("Cannot delete department with assigned employees");
    }
    
    // Delete the department
    const department = await prisma.deparment.delete({
      where: { id },
    });
    
    return department;
  } catch (error: any) {
    console.error("Error deleting department:", error);
    throw new Error(error.message || "Failed to delete department");
  }
};
