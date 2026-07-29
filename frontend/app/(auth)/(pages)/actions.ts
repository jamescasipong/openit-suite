"use server"
import { apiPost } from "@/lib/api"


export const createAccountByInvite = async (user: any) => {
    try {
        const response = await apiPost("/create-account/invite", user);

        return {
            error: false,
            message: "Account created successfully",
            data: response.data
        }
    }
    catch(error: any){
        return {
            error: true,
            message: error?.message || "An error occurred while creating the account"
        }
    }
}

export const createAccountWithTenant = async (user: any) => {
    try {
        const response = await apiPost("/create-account", user);

        return {
            error: false,
            message: "Account created successfully",
            data: response.data
        }
    }
    catch(error: any){
        return {
            error: true,
            message: error?.message || "An error occurred while creating the account"
        }
    }
}