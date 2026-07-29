// Secure storage retrieval using API instead of direct Supabase client
import { retrievePDF as apiRetrievePDF, retrieveImage as apiRetrieveImage } from "@/lib/api/storage";

export const retrievePDF = async (filePath: string) => {
  // Use the secure API endpoint instead of direct Supabase client
  return await apiRetrievePDF(filePath);
};

export const retrieveImage = async (filePath: string) => {
  // Use the secure API endpoint instead of direct Supabase client
  return await apiRetrieveImage(filePath);
};
