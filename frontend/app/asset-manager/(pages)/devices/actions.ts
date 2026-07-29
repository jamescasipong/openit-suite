"use server"

import { apiPost, apiDelete, apiGet } from "@/lib/api"
import { Employees } from "../employees/components/add-employee-ui";
import {cache} from "react"
import apiInstance from "@/lib/api/axios";
import { cookies } from "next/headers";

export async function getDevice(id: string) {
    try {
        const res = await apiGet(`/device/${id}`)

        console.log("Device response:", res.data);

        return {
            error: false,
            data: res.data,
            status: "success",
            message: "Device retrieved successfully"
        }
    }
    catch(error: any){
        console.error("Error retrieving device:", error.response?.data || error.message);
        
        return {
            error: true,
            data: null,
            status: "error",
            message: error.response?.data || error.message
        }
    }
}


export const getDevices = cache(async () => {
    try {
        const res = await apiGet("/device")

        return res.data
    }
    catch(error: any){
        console.error("Error retrieving devices:", error.response?.data || error.message);
        
        return [];
    }
});

export const createDevice = async (deviceData: any) => {
    try {
        const response = await apiPost("/device", deviceData);

        return response.data;
    } catch (error: any) {
        
        return error.response?.data || error.message;
    }
}

export const createDevices = async (deviceData: any) => {
    try {
        const isDeviceArray = Array.isArray(deviceData) && deviceData.length > 0;

        const endpoint = isDeviceArray ? "/device/bulk" : "/device";

        const body = isDeviceArray ? deviceData : deviceData[0];
        
        const response = await apiPost(endpoint, body);

        return {
            error: false,
            message: "Added devices successfully!"
        }
    }
    catch(error: any){
        return {
            error: true,
            message: "There's an error occured during device creation"
        }
    }
}

export const deleteDevice = async (id: string) => {
    try {
        const response = await apiDelete(`/device`, id);

        return response.data;
    } catch (error: any) {
        
        return error.response?.data || error.message;
    }
}

export const updateDevice = async (id: string, deviceData: any) => {
    const cookieStore = await cookies();
    const cookieHeader = cookieStore.toString();

    try {
        console.log("Updating device with ID:", id);
        console.log("Device data:", JSON.stringify(deviceData));

        const response = await apiInstance.put(
            `/device/${id}`,
            deviceData,
            {
                headers: {
                    "Content-Type": "application/json",
                    Cookie: cookieHeader,
                },
                withCredentials: true,
            }
        );

        console.log("Device update response:", response.data);
        return response.data;
    } catch (error: any) {
        console.error("Error updating device:", {
            message: error.message,
            status: error.response?.status,
            data: error.response?.data
        });
        
        throw error;
    }
}

export const retrieveAvailableDevices = async () => {
    try {
        const res = await apiGet("/device/available")

        return res.data
    }
    catch(error: any){
        console.error("Error retrieving devices:", error.response?.data || error.message);
        
        return null;
    }
}

export const retrieveEmployee = cache(async () => {
    try {
        const res = await apiGet("/employee")

        return res.data
    }
    catch(error: any){
        console.error("Error retrieving devices:", error.response?.data || error.message);
        
        return null;
    }
})

export const retrieveEmployeeDeviceByDevice = async (id: string) => {
    try {
        const res = await apiGet(`/employeeDevice/device/${id}`)
        
        console.log("Employee devices response:", res.data);

        return {
            error: false,
            data: res.data,
            status: "success",
            message: "Employee devices retrieved successfully"
        }
    }
    catch(error: any){
        console.error("Error retrieving devices:", error.response?.data || error.message);
        
        return {
            error: true,
            data: null,
            status: "error",
            message: error.response?.data || error.message
        }
    }
}

export const createSignForm = async ({employeeId, deviceId}: any) => {
    try {
        const res = await apiPost("/signature", {employeeId, deviceId}) as any

        console.log("res", res)

        return {
            error: false,
            message: "Signature created successfully",
            data: res.data
        }
    }
    catch(error: any){
        console.error("Error creating signature:", {
        data: error.response?.data,
        message: error.message,
        });

        
        return {error: true, message: error.response?.data || error.message};
    }
}