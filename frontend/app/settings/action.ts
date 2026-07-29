import { apiPost, apiGet, apiPut, apiDelete } from "@/lib/api";

export const createSignature = async (signature: string, userId: string) => {
  try {
    const response = await apiPost(
    `/user/${userId}/signature`, {
        signature,
    });
    
    return response;
  }
  catch (error) {
    console.error("Error creating signature:", error);
    throw error;
  }
};

export const changePassword = async (currentPassword: string, newPassword: string) => {
  try {
    const response = await apiPost("/user/change-password", {
      currentPassword,
      newPassword,
    }) as any;

    return {
      error: false,
      message: response.message || "Password changed successfully.",
      status: "success",
    };
  } catch (error: any) {
    console.error("Error changing password:", error.message);
    return {
      error: true,
      message: error?.message || "Failed to change password.",
      status: "error",
    };
  }
};

export const getMySignature =async () => {
  try {
    const response = await apiGet("/user/my-signature") as any;
    return {
      error: false,
      data: response.data,
      status: "success",
      message: "Signature retrieved successfully",
    }
  } catch (error) {
    console.error("Error retrieving my signature:", error);
    return {
      error: true,
      data: null,
      status: "error",
      message: "An error occurred while retrieving your signature.",
      details: error instanceof Error ? error.message : "Unknown error"
    }
  }
}

export const getAdminSignatures = async (id: string) => {
  try {
    const response = await apiGet(`/user/${id}/signature`) as any;

    console.log("Admin signatures response:", response);
    return response.data;
  } catch (error) {
    console.error("Error retrieving admin signatures:", error);
    throw error;
  }
}

export const addEmailToTenant = async (emailProvider: any) => {
  try {
    const response = await apiPost("/email_provider", emailProvider) as any;
    return response.data;
  } catch (error) {
    console.error("Error adding email provider:", error);
    throw error;
  }
}

export const getEmailProviderByTenant = async () => {
  try {
    const response = await apiGet("/email_provider") as any;

    console.log("Email provider response:", response);
    return {
      error: false,
      data: response.data,
      status: "success",
      message: "Email provider retrieved successfully",
    }
  } catch (error) {
    console.error("Error retrieving email provider:", error);
    return {
      error: true,
      data: null,
      status: "error",
      message: "An error occurred while retrieving the email provider.",
      details: error instanceof Error ? error.message : "Unknown error"
    }
  }
}

export const updateEmailProvider = async (emailProvider: any) => {
  try {
    const response = await apiPut("/email_provider", emailProvider.id, emailProvider) as any;
    return response.data;
  } catch (error) {
    console.error("Error updating email provider:", error);
    throw error;
  }
};

export const deleteEmailProvider = async () => {
  try {

    await apiDelete("/email_provider");
    return {
      error: false,
      status: "success",
      message: "Email provider deleted successfully",
    };
  } catch (error) {
    console.error("Error deleting email provider:", error);
    return {
      error: true,
      status: "error",
      message: "An error occurred while deleting the email provider.",
      details: error instanceof Error ? error.message : "Unknown error"
    };
  }
};

export const requestPasswordResetEmail = async () => {
  try {
    const response = await apiPost("/user/request-password-reset", {}) as any;
    return {
      error: false,
      message: response.message || "Password reset email sent successfully.",
      status: "success",
    };
  } catch (error: any) {
    console.error("Error requesting password reset:", error.message);
    return {
      error: true,
      message: error?.message || "Failed to send password reset email.",
      status: "error",
    };
  }
};
