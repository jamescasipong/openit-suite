// API wrapper for secure storage operations
// This replaces direct Supabase calls to keep service role key secure

import { apiPost, apiGet } from './crud';

interface StorageResponse {
  url: string | null;
  error?: string;
  message?: string;
}

// Upload PDF to storage via API
export const uploadPDF = async (
  pdfDataUri: string,
  fileName: string
): Promise<string | null> => {
  try {
    const response = await apiPost('/storage/upload/pdf', {
      pdfDataUri,
      fileName,
    }) as any;

    return response.url || null;
  } catch (error) {
    console.error('Error uploading PDF:', error);
    return null;
  }
};

// Upload image to storage via API
export const uploadImage = async (
  imageDataUri: string,
  fileName: string
): Promise<string | null> => {
  try {
    const response = await apiPost('/storage/upload/image', {
      imageDataUri,
      fileName,
    }) as any;

    return response.url || null;
  } catch (error) {
    console.error('Error uploading image:', error);
    return null;
  }
};

// Retrieve PDF URL via API
export const retrievePDF = async (fileName: string) => {
  try {
    const response = await apiGet(`/storage/retrieve/pdf/${encodeURIComponent(fileName)}`) as any;

    return { url: response.url || null, error: null };
  } catch (error) {
    console.error('Error retrieving PDF:', error);
    return { 
      url: null, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
};

// Retrieve image URL via API
export const retrieveImage = async (fileName: string) => {
  try {
    const response = await apiGet(`/storage/retrieve/image/${encodeURIComponent(fileName)}`) as any;

    return { url: response.url || null, error: null };
  } catch (error) {
    console.error('Error retrieving image:', error);
    return { 
      url: null, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
};
