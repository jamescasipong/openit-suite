"use server";

import apiInstance from "@/lib/api/axios";
import { cookies } from "next/headers";
import { Employees } from "./components/add-employee-ui";
import axios from "axios";
import { ApiResponse } from "@/types/api";
import { getEntity } from "@/lib/api";
import {cache} from "react";

interface EmployeeDevice {
  id: string;
  employeeId: string;
  deviceId: string;
  assignedAt: Date;
  devicePicUrl?: string;
  createdAt: Date;
  pdfUrl?: string;
  updatedAt?: Date;
  assignedBy: string;
  tenantId: string;
  status: string;
  surrenderedBy?: string;
  reasonForSurrender?: string;
  surrenderedAt?: Date;
  device: {
    id: string;
    type: string;
    serialNumber: string;
    brand?: string;
    model?: string;
  };
  employee: {
    id: string;
    name: string;
    department?: {
      id: string;
      name: string;
    };
  };
}

export const getEmployee = cache(async (id: string) => {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore.toString();

  try {
    // Log the request being made for debugging
    console.log(`Fetching employee with ID: ${id}`);

    const response = await apiInstance.get(`/employee/${id}`, {
      withCredentials: true,
      headers: {
        Cookie: cookieHeader, // Send the cookie with the request
      },
    });
    // Return data in a consistent format
    return response.data; // Adjust based on your API response structure
  } catch (error: any) {
    // More detailed error logging
    console.error("Error fetching employee:", {
      message: error.message,
      status: error.response?.status,
      responseData: error.response?.data,
    });

    // Return a structured error for better handling
    return {
      success: false,
      error: error.response?.data?.message || error.message,
      statusCode: error.response?.status,
    };
  }
});

export const getEmployees = async () => {
  try {
    const response = await getEntity("/employee");

    console.log("Employees response:", response.data); // Log the response data

    return response.data; // Adjust based on your API response structure
  } catch (error: any) {
    console.error(
      "Error retrieving employees:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const getDepartments = async () => {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore.toString();

  try {
    const response = await getEntity("/department");

    console.log("Departments response:", response.data); // Log the response data
    return response; // Adjust based on your API response structure
  } catch (error) {
    console.error("Error fetching departments:", error);
    throw error;
  }
};

export async function createEmployee(employeeData: Employees[]) {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore.toString();

  try {
    // Determine if we're sending a single employee or multiple employees
    const isArray = Array.isArray(employeeData) && employeeData.length > 0;

    const endpoint = isArray ? "/employee/bulk" : "/employee";

    const response = await apiInstance.post(
      endpoint,
      isArray ? employeeData : employeeData[0],
      {
        headers: {
          "Content-Type": "application/json",
          Cookie: cookieHeader, // Send the cookie with the request
        },
        withCredentials: true,
      }
    );

    return {
      success: true,
      message: isArray
        ? "Employees created successfully"
        : "Employee created successfully",
      data: response.data,
    } as ApiResponse;
  } catch (error) {
    console.error("Error in createEmployee action:", error);
    if (axios.isAxiosError(error)) {
      return {
        success: false,
        message:
          error.response?.data?.message ||
          "An error occurred while creating the employee.",
        statusCode: error.response?.status,
      } as ApiResponse;
    }

    return {
      success: false,
      message: "An unexpected error occurred.",
      statusCode: 500,
    } as ApiResponse;
  }
}

export const updateEmployee = async (employeeId: string, formData: any) => {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore.toString();

  try {
    // Check if hiredDate already has the time component to avoid double formatting
    const hiredDate = formData.hiredDate;
    let formattedData = { ...formData };

    // Only format if it's a simple date string without time component
    if (hiredDate && !hiredDate.includes("T")) {
      formattedData.hiredDate = `${hiredDate}T00:00:00Z`;
    } else if (hiredDate && hiredDate.includes("T00:00:00Z")) {
      // Already correctly formatted, use as is
      formattedData.hiredDate = hiredDate;
    }

    console.log("Sending data to API:", JSON.stringify(formattedData));

    const response = await apiInstance.put(
      `/employee/${employeeId}`,
      formattedData,
      {
        headers: {
          "Content-Type": "application/json",
          Cookie: cookieHeader, // Send the cookie with the request
        },
        withCredentials: true,
      }
    );

    return response.data;
  } catch (error) {
    console.error("Error updating employee:", JSON.stringify(error));
    return error;
  }
};

export const getEmployeeStatuses = async () => {
  try {
    const response = await getEntity("/employee-statuses");

    console.log("Employee statuses response:", response); // Log the response data
    return response; // Adjust based on your API response structure
  } catch (error) {
    console.error("Error fetching employee statuses:", error);
    throw error;
  }
};

export const deleteEmployee = async (employeeId: string) => {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore.toString();

  try {
    const response = await apiInstance.delete(`/employee/${employeeId}`, {
      headers: {
        Cookie: cookieHeader, // Send the cookie with the request
      },
    });
    return response.data; // Adjust based on your API response structure
  } catch (error) {
    console.error("Error deleting employee:", error);
    throw error;
  }
};


export const getEmployeeDeviceById = async (id: string) => {
  try {
    console.log("Retrieving device for employee ID:", id);
    const res = await getEntity(`/employeeDevice/employee/${id}`);
    const device = res?.data as EmployeeDevice[];

    console.log("Retrieved device:", device);
    return {
      data: device,
      error: false,
      status: "success",
      message: "Device retrieved successfully",
    };
  } catch (error: any) {
    console.error("Error retrieving devices:", error.response?.data || error.message);

    return {
      data: null,
      error: true,
      status: "error",
      message: "An error occurred while retrieving the device.",
      details: error instanceof Error ? error.message : "Unknown error",
    };
  }
}