import { apiPost } from "@/lib/api";

export const validateToken = async (token: string) => {
  try {
    const response = (await apiPost(
      "reset-password/verify-token",
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )) as any;

    console.log("Response from validateToken:", response);

    return {
      error: false,
      data: response.payload,
      message: response.message || "Token is valid.",
    };
  } catch (error: any) {
    return {
      error: true,
      message: error.message || "Invalid or expired token.",
    };
  }
};

export const resetPassword = async (
  userId: string,
  password: string,
  token: string
) => {
  try {
    const response = await apiPost(
      "reset-password",
      {
        userId,
        newPassword: password,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    ) as any;

    return {
      error: false,
      message: response.message || "Password reset successfully.",
    };

  } catch (error: any) {
    return {
      error: true,
      message: error.message || "Failed to reset password.",
    };
  }
};
