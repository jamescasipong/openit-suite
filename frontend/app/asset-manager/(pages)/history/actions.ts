import { deleteEntity, getEntity } from "@/lib/api";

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
    description?: string;
  };
  employee: {
    id: string;
    name: string;
    email?: string;
    department?: {
      id: string;
      name: string;
    };
  };
  assignedByUser?: {
    id: string;
    name: string;
  };
  surrenderedByUser?: {
    id: string;
    name: string;
  };
}

export const getEmployeeDeviceById = async (id: string) => {
    try {
        const res = await getEntity("/employeeDevice/" + id);
        const device = res?.data as EmployeeDevice | null;

        console.log("Retrieved device:", device);
        return {
            data: device,
            error: false,
            status: "success",
            message: "Device retrieved successfully"
        };
    } catch(error: any){
        console.error("Error retrieving devices:", error.response?.data || error.message);
        
        return {
            data: null,
            error: true,
            status: "error",
            message: "An error occurred while retrieving the device.",
            details: error instanceof Error ? error.message : "Unknown error"
        };
    }
};


export const employeeDevice = async () => {
    try {
        const res = await getEntity("/employeeDevice")

        return res.data
    }
    catch(error: any){
        console.error("Error retrieving devices:", error.response?.data || error.message);
        
        return null;
    }
}

export const deleteEmployeeDevice = async (id: string) => {
    try {
        const res = await deleteEntity(`/employeeDevice`, id)
        
        return res.data
    }
    catch(error: any){
        console.error("Error retrieving devices:", error.response?.data || error.message);
        
        return null;
    }
}