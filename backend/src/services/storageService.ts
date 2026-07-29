import { supabase } from "../storage/supabase.js";
import fs from "fs";
import path from "path";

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

  private static saveFileLocally(buffer: Buffer, fileName: string): string | null {
    try {
      const relativePath = path.join("uploads", fileName);
      // Attempt saving directly to frontend public directory for instant serving
      const fullPath = path.resolve(process.cwd(), "..", "frontend", "public", relativePath);

      const dir = path.dirname(fullPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      fs.writeFileSync(fullPath, buffer);
      console.log(`[StorageService] Saved file locally at: ${fullPath}`);
      return `http://localhost:3000/${relativePath.replace(/\\/g, "/")}`;
    } catch (err) {
      console.warn("[StorageService] Could not save file locally:", err);
      return null;
    }
  }

  // Upload PDF to Supabase Storage (with Local Disk fallback for dev/offline)
  static async uploadPDF(
    pdfDataUri: string,
    fileName: string
  ): Promise<UploadResponse> {
    try {
      const base64Data = pdfDataUri.split(",")[1];
      if (!base64Data) {
        throw new Error("Invalid PDF data URI");
      }

      const buffer = Buffer.from(base64Data, "base64");
      const isDev = process.env.NODE_ENV !== "production" || process.env.ENVIRONMENT === "development";

      // Save locally if running in development environment
      if (isDev) {
        const localUrl = this.saveFileLocally(buffer, fileName);
        if (localUrl) {
          return { url: localUrl };
        }
      }

      // Upload to Supabase Storage in production or as primary cloud store
      const targetBucket = "employee-pdfs";
      const filePath = fileName;

      const { error: uploadError } = await supabase.storage
        .from(targetBucket)
        .upload(filePath, buffer, {
          contentType: "application/pdf",
          upsert: true,
        });

      if (uploadError) {
        console.warn("[StorageService] Cloud upload notice, using local file system:", uploadError.message);
        const localUrl = this.saveFileLocally(buffer, fileName);
        return { url: localUrl || pdfDataUri };
      }

      const signedUrlResponse = await this.retrievePDF(filePath);
      return signedUrlResponse;
    } catch (error) {
      console.error("[StorageService] Error in PDF upload:", error);
      const base64Data = pdfDataUri.split(",")[1];
      if (base64Data) {
        const localUrl = this.saveFileLocally(Buffer.from(base64Data, "base64"), fileName);
        if (localUrl) return { url: localUrl };
      }
      return {
        url: pdfDataUri,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  // Retrieve PDF with signed URL
  static async retrievePDF(filePath: string): Promise<RetrieveResponse> {
    try {
      const isDev = process.env.NODE_ENV !== "production" || process.env.ENVIRONMENT === "development";
      if (isDev) {
        const localPath = path.join("uploads", filePath);
        const fullPath = path.resolve(process.cwd(), "..", "frontend", "public", localPath);
        if (fs.existsSync(fullPath)) {
          return { url: `http://localhost:3000/${localPath.replace(/\\/g, "/")}` };
        }
      }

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
      const isDev = process.env.NODE_ENV !== "production" || process.env.ENVIRONMENT === "development";
      if (isDev) {
        const localPath = path.join("uploads", filePath);
        const fullPath = path.resolve(process.cwd(), "..", "frontend", "public", localPath);
        if (fs.existsSync(fullPath)) {
          return { url: `http://localhost:3000/${localPath.replace(/\\/g, "/")}` };
        }
      }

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

  // Upload image to Storage
  static async uploadImage(
    imageDataUri: string,
    fileName: string
  ): Promise<UploadResponse> {
    try {
      const base64Data = imageDataUri.split(",")[1];
      if (!base64Data) {
        throw new Error("Invalid image data URI");
      }

      const buffer = Buffer.from(base64Data, "base64");
      const isDev = process.env.NODE_ENV !== "production" || process.env.ENVIRONMENT === "development";

      if (isDev) {
        const localUrl = this.saveFileLocally(buffer, fileName);
        if (localUrl) {
          return { url: localUrl };
        }
      }

      const targetBucket = "employee-images";
      const filePath = fileName;

      const { error: uploadError } = await supabase.storage
        .from(targetBucket)
        .upload(filePath, buffer, {
          contentType: "image/jpeg",
          upsert: true,
        });

      if (uploadError) {
        console.warn("[StorageService] Cloud image upload notice, using local file system:", uploadError.message);
        const localUrl = this.saveFileLocally(buffer, fileName);
        return { url: localUrl || imageDataUri };
      }

      const signedUrlResponse = await this.retrieveImage(filePath);
      return signedUrlResponse;
    } catch (error) {
      console.error("Error in image upload:", error);
      const base64Data = imageDataUri.split(",")[1];
      if (base64Data) {
        const localUrl = this.saveFileLocally(Buffer.from(base64Data, "base64"), fileName);
        if (localUrl) return { url: localUrl };
      }
      return {
        url: imageDataUri,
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
