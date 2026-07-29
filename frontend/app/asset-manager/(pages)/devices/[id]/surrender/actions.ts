import { updateEntity } from "@/lib/api"
import { updateDevice } from "../../actions"


export const surrenderDevice = async (deviceId: string, reasonForSurrender?: string) => {
    try {
        const response = await updateEntity(`/device`, deviceId,  { 
            reasonForSurrender

        }, `surrender`) as any;

        return {
            error: false,
            data: response.data,
            status: "success",
            message: "Device surrendered successfully",
        }
    }
    catch (error) {
        console.error("Error surrendering device:", error);
        return {
            error: true,
            data: null,
            status: "error",
            message: "An error occurred while surrendering the device.",
            details: error instanceof Error ? error.message : "Unknown error"
        }
    }
}