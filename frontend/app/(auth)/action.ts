import axios from "axios";
// import { PersistentLoginLimiter } from "../../lib/persistentLoginLimiter";
import { updateEntity } from "@/lib/api";


export const signIn = async (email: string, password: string, remember: boolean, totpToken?: string) => {
    // const loginLimiter = new PersistentLoginLimiter(5, 10 * 60 * 1000); // 5 attempts every 10 minutes

    try {
        // loginLimiter.recordAttempt(); // Record the login attempt
        const requestBody: any = { email, password };
        if (totpToken) {
            requestBody.totpToken = totpToken;
        }

        const response = await axios.post("/api/login", requestBody, {
            withCredentials: true, // Include credentials (cookies) in the request
            params: {
               remember
            }
        });

        console.log("Sign in response:", response.data);
        return response.data;
    } catch (error) {
        console.error("Error signing in:", error);
        throw error;
    }
}

export const signOut = async () => {
    try {
        const response = await axios.post("/api/logout", {}, {
            withCredentials: true, // Include credentials (cookies) in the request
        });

        console.log("Sign out response:", response.data);
        return response.data;
    } catch (error) {
        console.error("Error signing out:", error);
        throw error;
    }
}

export const resetPassword = async (email: string) => {
    try {
        const response = await updateEntity("/auth/reset-password", email, {});
        return response;
    } catch (error) {
        console.error("Error resetting password:", error);
        throw error;
    }
};