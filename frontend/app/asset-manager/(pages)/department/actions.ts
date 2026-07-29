import { apiPost, apiDelete, apiGet, apiPut } from "@/lib/api"

export interface Department {
  id: string;
  name: string;
  description?: string;
  employeeCount?: number;
  createdAt: string;
  updatedAt?: string;
}

export async function retrieveDepartments() {
    try {
        const res = await apiGet(`/department`)

        return {
            error: false,
            data: res.data,
            status: "success",
            message: "Departments retrieved successfully"
        }
    }
    catch(error: any){
        return {
            error: true,
            data: null,
            status: "error",
            message: error.response?.data?.message || error.message
        }
    }
}

export async function createDepartment(department: any) {
    try {
        const res = await apiPost(`/department`, department)

        return {
            error: false,
            data: res.data,
            status: "success",
            message: "Department created successfully"
        }
    }
    catch(error: any){
        console.error("Error creating department:", error.response?.data || error.message);
        
        return {
            error: true,
            data: null,
            status: "error",
            message: error.response?.data?.message || error.message
        }
    }
}

export async function updateDepartment(id: string, department: any) {
    try {
        const res = await apiPut(`/department`, id, department);

        return {
            error: false,
            data: res.data,
            status: "success",
            message: "Department updated successfully"
        }
    }
    catch(error: any){
        console.error("Error updating department:", error.response?.data || error.message);
        
        return {
            error: true,
            data: null,
            status: "error",
            message: error.response?.data?.message || error.message
        }
    }
}

export async function deleteDepartment(id: string) {
    try {
        const res = await apiDelete(`/department`, id);

        return {
            error: false,
            data: res.data,
            status: "success",
            message: "Department deleted successfully"
        }
    }
    catch(error: any){
        console.error("Error deleting department:", error.response?.data || error.message);
        
        return {
            error: true,
            data: null,
            status: "error",
            message: error.response?.data?.message || error.message
        }
    }
}

export async function getDepartmentById(id: string) {
    try {
        const res = await apiGet(`/department/${id}`);

        return {
            error: false,
            data: res.data,
            status: "success",
            message: "Department retrieved successfully"
        }
    }
    catch(error: any){
        console.error("Error retrieving department:", error.response?.data || error.message);
        
        return {
            error: true,
            data: null,
            status: "error",
            message: error.response?.data?.message || error.message
        }
    }
}