// Secure storage upload using API instead of direct Supabase client
import { uploadPDF as apiUploadPDF } from "@/lib/api/storage";

// Function to upload PDF via secure API
export const uploadPDF = async (
  pdfDataUri: string,
  fileName: string
): Promise<string | null> => {
  // Use the secure API endpoint instead of direct Supabase client
  return await apiUploadPDF(pdfDataUri, fileName);
};
