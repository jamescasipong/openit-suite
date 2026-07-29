import { apiGet, apiPost } from "@/lib/api";

export const retrieveSignForms = async () => {
    try {
        const response = await apiGet("/signature") as any;
        return response.data;
    }
    catch (error) {
        console.error("Error retrieving sign forms:", error);
        return null;
    }
}

export const retrieveSignForm = async (id: string) => {
    try {
        const response = await apiGet(`/signform/${id}`) as any;

        console.log("response", response);

        return response.data;
    }
    catch (error) {
        console.error("Error retrieving sign form:", error);
        return null;
    }
}

export const sendSignatureReminder = async (formId: string) => {
    try {
        console.log("Sending reminder for form ID:", formId);
        
        const response = await apiPost(`/signature/${formId}/reminder`, {}) as any;
        
        console.log("Reminder response:", response);
        
        return {
            error: false,
            message: "Reminder sent successfully",
            data: response.data || response
        };
    } catch (error: any) {
        console.error("Error sending reminder:", error.response?.data || error.message);
        
        return {
            error: true,
            message: error.response?.data?.message || error.message || "Failed to send reminder",
            data: null
        };
    }
};