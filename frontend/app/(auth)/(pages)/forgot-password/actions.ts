import { apiPost } from "@/lib/api";

export const sendForgotPasswordEmail = async (email: string) => {
  try {
    const response = (await apiPost("reset-password/request-token", {
      email,
    })) as any;

    return {
      error: false,
      message:
        response.message ||
        "Forgot password email sent successfully. Please check your inbox.",
    };
  } catch (error: any) {
    return {
      error: true,
      message:
        error.message ??
        "Failed to send forgot password email. Please try again later.",
    };
  }
};
