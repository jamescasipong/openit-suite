"use server";

import { apiPost } from "@/lib/api";

export const changePassword = async (
  currentPassword: string,
  newPassword: string
) => {
  // Here you would typically call an API endpoint to change the password
  // For example, using fetch or axios to send a POST request to your backend
  // This is a placeholder implementation

  if (!currentPassword || !newPassword) {
    throw new Error("Current password and new password are required.");
  }

  try {
    const response = await apiPost("/user/change-password", {
      currentPassword,
      newPassword,
    }) as any;

    return {
        error: false,
        message: response.message || "Password changed successfully.",
    }
  } catch (error: any) {

    console.error("Error changing password:", error.message);
    return {
      error: true,
      message: error?.message || "Failed to change password.",
    };
  }
};
