import { apiGet, apiPut } from "@/lib/api";
import { Result } from "@/types/api";
import { error } from "console";

export const fetchSignature = async (id: string) => {
  const response = (await apiGet(`/signform/${id}`)) as any;

  return response.data;
};

export const signForm = async (
  id: string,
  signatureData: {
    formId: string;
    date: string;
    deviceDetails: any;
    employeeDetails: any;
    name: string;
    signature: string | null;
    termsAndConditions: string;
    adminSignature?: string | null;
  }
): Promise<Result> => {
  try {
    const response = await apiPut(
      `/signform`,
      id,
      signatureData,
      "sign"
    ) as any;

    return {
      error: false,
      message: response.message || "Form signed successfully",
      data: response.data,
    };
  } catch (error: any) {
    return {
      error: true,
      message: error.message || "Failed to sign form",
      data: null,
    };
  }
};
