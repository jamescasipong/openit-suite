// TOTP API functions
import axios from "axios";

export interface TotpSetupResponse {
  success: boolean;
  data?: {
    secret: string;
    qrCode: string;
    backupCodes: string[];
    manualEntryKey: string;
  };
  error?: string;
}

export interface TotpStatusResponse {
  success: boolean;
  data?: {
    isEnabled: boolean;
    enabledAt?: string;
  };
  error?: string;
}

export interface ApiResponse {
  success: boolean;
  message?: string;
  error?: string;
  data?: any;
}

/**
 * Get TOTP status for the current user
 */
// Cache for TOTP status
let totpStatusCache: {data: TotpStatusResponse, timestamp: number} | null = null;
const CACHE_TTL = 10000; // 10 seconds cache

export async function getTotpStatus(): Promise<TotpStatusResponse> {
  try {
    const now = Date.now();
    
    // Return cached response if available and fresh
    if (totpStatusCache && (now - totpStatusCache.timestamp < CACHE_TTL)) {
      return totpStatusCache.data;
    }
    
    // Add a timeout to the request to prevent hanging
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    const response = await axios.get("/api/totp/status", {
      withCredentials: true,
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    
    // Cache the response
    totpStatusCache = {
      data: response.data,
      timestamp: now
    };
    
    return response.data;
  } catch (error: any) {
    console.error("Error getting TOTP status:", error);
    // If we have a cached response, return it even if expired when there's an error
    if (totpStatusCache) {
      console.log("Returning cached TOTP status due to error");
      return totpStatusCache.data;
    }
    
    return {
      success: false,
      error: error.response?.data?.error || error.message || "Failed to get TOTP status",
    };
  }
}

/**
 * Generate TOTP setup data (QR code, secret, backup codes)
 */
export async function generateTotpSetup(): Promise<TotpSetupResponse> {
  try {
    const response = await axios.get("/api/totp/setup", {
      withCredentials: true,
    });
    return response.data;
  } catch (error: any) {
    console.error("Error generating TOTP setup:", error);
    return {
      success: false,
      error: error.response?.data?.error || error.message || "Failed to generate TOTP setup",
    };
  }
}

/**
 * Enable TOTP with verification token
 */
export async function enableTotp(token: string): Promise<ApiResponse> {
  try {
    const response = await axios.post("/api/totp/enable", 
      { token },
      { withCredentials: true }
    );
    return response.data;
  } catch (error: any) {
    console.error("Error enabling TOTP:", error);
    return {
      success: false,
      error: error.response?.data?.error || error.message || "Failed to enable TOTP",
    };
  }
}

/**
 * Disable TOTP with password verification
 */
export async function disableTotp(password: string): Promise<ApiResponse> {
  try {
    const response = await axios.post("/api/totp/disable", 
      { password },
      { withCredentials: true }
    );
    return response.data;
  } catch (error: any) {
    console.error("Error disabling TOTP:", error);
    return {
      success: false,
      error: error.response?.data?.error || error.message || "Failed to disable TOTP",
    };
  }
}

/**
 * Generate new backup codes
 */
export async function generateNewBackupCodes(password: string): Promise<ApiResponse> {
  try {
    const response = await axios.post("/api/totp/backup-codes", 
      { password },
      { withCredentials: true }
    );
    return response.data;
  } catch (error: any) {
    console.error("Error generating backup codes:", error);
    return {
      success: false,
      error: error.response?.data?.error || error.message || "Failed to generate backup codes",
    };
  }
}
