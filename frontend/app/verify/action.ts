import { ApiError, ValidationError } from "@/errors";
import { apiPost } from "@/lib/api"

export const verifyTokenAction = async (token: string) => {
    try {
        const response = await apiPost("/user/verify-email?token=" + token, {}) as any;

        return {
            error: false,
            message: "Token verified successfully",
        }
    }
    catch (error: any) {
        if (error instanceof ApiError) {
            return {
                error: true,
                message: error.message || "Validation error occurred"
            }
        }

        return {
            error: true,
            message: error?.message || "An error occurred while verifying the token"
        }
    }
 
}