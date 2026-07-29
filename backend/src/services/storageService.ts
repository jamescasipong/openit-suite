import { supabase } from "../storage/supabase.js";

export interface UploadResponse {
  url: string | null;
  error?: string;
}

export interface RetrieveResponse {
  url: string | null;
  error?: string;
}

export class StorageService {
  private static expirationTime = 10 * 60; // 10 minutes expiration
  // Upload PDF to Supabase Storage
  static async uploadPDF(
    pdfDataUri: string,
    fileName: string
  ): Promise<UploadResponse> {
    try {
      // Convert data URI to buffer
      const base64Data = pdfDataUri.split(",")[1];
      if (!base64Data) {
        throw new Error("Invalid PDF data URI");
      }

      const buffer = Buffer.from(base64Data, "base64");

      // Upload to Supabase Storage
      const targetBucket = "employee-pdfs";
      const filePath = fileName;

      const { error: uploadError } = await supabase.storage
        .from(targetBucket)
        .upload(filePath, buffer, {
          contentType: "application/pdf",
          upsert: true,
        });

      if (uploadError) {
        console.error("Upload error:", uploadError);
        return { url: null, error: uploadError.message };
      }

      // Get signed URL for private file
      const signedUrlResponse = await this.retrievePDF(filePath);

      return signedUrlResponse;
    } catch (error) {
      console.error("Error in PDF upload:", error);
      return {
        url: null,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  // Retrieve PDF with signed URL
  static async retrievePDF(filePath: string): Promise<RetrieveResponse> {
    try {
      const { data, error: urlError } = await supabase.storage
        .from("employee-pdfs")
        .createSignedUrl(filePath, this.expirationTime);

      if (urlError) {
        return { url: null, error: urlError.message };
      }

      return { url: data?.signedUrl || null };
    } catch (error: any) {
      console.error("Error retrieving PDF:", error.message);
      return {
        url: null,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  // Retrieve image with signed URL
  static async retrieveImage(filePath: string): Promise<RetrieveResponse> {
    try {
      const { data, error: urlError } = await supabase.storage
        .from("employee-images")
        .createSignedUrl(filePath, this.expirationTime);

      if (urlError) {
        return { url: null, error: urlError.message };
      }

      return { url: data?.signedUrl || null };
    } catch (error) {
      console.error("Error retrieving image:", error);
      return {
        url: null,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  // Upload image to Supabase Storage
  static async uploadImage(
    imageDataUri: string,
    fileName: string
  ): Promise<UploadResponse> {
    try {
      // Convert data URI to buffer
      const base64Data = imageDataUri.split(",")[1];
      if (!base64Data) {
        throw new Error("Invalid image data URI");
      }

      const buffer = Buffer.from(base64Data, "base64");

      // Upload to Supabase Storage
      const targetBucket = "employee-images";
      const filePath = fileName;

      const { error: uploadError } = await supabase.storage
        .from(targetBucket)
        .upload(filePath, buffer, {
          contentType: "image/jpeg", // Adjust based on image type
          upsert: true,
        });

      if (uploadError) {
        console.error("Upload error:", uploadError);
        return { url: null, error: uploadError.message };
      }

      // Get signed URL for private file
      const signedUrlResponse = await this.retrieveImage(filePath);

      return signedUrlResponse;
    } catch (error) {
      console.error("Error in image upload:", error);
      return {
        url: null,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  static async deleteFile(filePath: string): Promise<boolean> {
    try {
      const { error } = await supabase.storage
        .from("employee-pdfs")
        .remove([filePath]);

      if (error) {
        console.error("Error deleting file:", error);
        return false;
      }

      return true;
    } catch (error) {
      console.error("Error in file deletion:", error);
      return false;
    }
  }

  static async downloadFile(filePath: string) {
    try {
      const { data, error: downloadError } = await supabase.storage
        .from("employee-pdfs")
        .download(filePath);

      if (downloadError) {
        console.error("Download error:", downloadError);
        return { file: null, error: downloadError.message };
      }

      return { file: data || null };
    } catch (error) {
      console.error("Error downloading file:", error);
      return {
        file: null,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }
}
