import { toast } from "sonner";

/**
 * Interface for device session data
 */
export interface DeviceSession {
  id: string;
  deviceName: string;
  deviceType?: string;
  browser?: string;
  os?: string;
  location: string;
  ipAddress: string;
  lastActiveAt: Date;
  createdAt: Date;
  isCurrent: boolean;
}

export interface ApiSuccessResponse<T> {
  status: string;
  message: string;
  data: T;
  success: boolean;
}

export interface ApiErrorResponse {
  error: string;
  message?: string;
  success: boolean;
}

/**
 * Fetch all active sessions for the current user
 */
export async function getUserSessions(): Promise<DeviceSession[]> {
  try {
    console.log('Fetching sessions from Next.js API');
    
    // Use the Next.js API route instead of direct API calls
    const response = await fetch('/api/sessions', {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    
    const result = await response.json();
    console.log('Sessions API response:', result);
    
    if (!result.success || !result.data) {
      throw new Error(`Failed to fetch sessions: ${result.error || 'Unknown error'}`);
    }
    
    // Return the array of sessions from the data property
    return Array.isArray(result.data) ? result.data : [];
  } catch (error) {
    console.error('Error in getUserSessions client function:', error);
    throw error;
  }
}

/**
 * Terminate a specific session
 * @param sessionId The ID of the session to terminate
 */
export async function terminateSession(sessionId: string): Promise<void> {
  try {
    console.log(`Attempting to terminate session with ID: ${sessionId}`);
    
    // Use the Next.js API route instead of direct API calls
    const response = await fetch(`/api/sessions/${sessionId}`, {
      method: 'DELETE',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log(`Terminate session response status: ${response.status}`);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`HTTP error response: ${errorText}`);
      
      // Try to parse the error as JSON
      try {
        const errorJson = JSON.parse(errorText);
        if (errorJson.requiresTOTP) {
          throw new Error('TOTP verification required');
        }
      } catch (e) {
        // Not JSON or other parsing error, continue with the original error
      }
      
      throw new Error(`HTTP error! Status: ${response.status}, Details: ${errorText}`);
    }
    
    const result = await response.json();
    console.log('Terminate session response:', result);
    
    if (!result.success) {
      console.error('API reported failure:', result);
      if (result.requiresTOTP) {
        throw new Error('TOTP verification required');
      }
      throw new Error(result.message || result.error || 'Failed to terminate session');
    }
  } catch (error) {
    console.error('Error terminating session:', error);
    throw error; // Preserve the original error for better diagnostics
  }
}

/**
 * Terminate a specific session with TOTP verification
 * @param sessionId The ID of the session to terminate
 * @param totpToken TOTP token for verification
 */
export async function terminateSessionWithTotp(sessionId: string, totpToken: string): Promise<void> {
  try {
    console.log(`Attempting to terminate session with ID: ${sessionId} using TOTP verification`);
    
    // Use the Next.js API route instead of direct API calls
    const response = await fetch(`/api/sessions/${sessionId}`, {
      method: 'DELETE',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ totpToken })
    });
    
    console.log(`Terminate session with TOTP response status: ${response.status}`);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`HTTP error response: ${errorText}`);
      
      // Try to parse the error as JSON
      try {
        const errorJson = JSON.parse(errorText);
        if (errorJson.requiresTOTP) {
          throw new Error('TOTP verification required');
        }
      } catch (e) {
        // Not JSON or other parsing error, continue with the original error
      }
      
      throw new Error(`HTTP error! Status: ${response.status}, Details: ${errorText}`);
    }
    
    const result = await response.json();
    console.log('Terminate session with TOTP response:', result);
    
    if (!result.success) {
      console.error('API reported failure:', result);
      throw new Error(result.message || result.error || 'Failed to terminate session');
    }
  } catch (error) {
    console.error('Error terminating session with TOTP:', error);
    throw error; // Preserve the original error for better diagnostics
  }
}

/**
 * Terminate all other sessions except the current one
 */
export async function terminateAllOtherSessions(): Promise<void> {
  try {
    console.log('Client: Attempting to terminate all other sessions');
    
    // Use AbortController for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
    
    // Use the Next.js API route instead of direct API calls
    const response = await fetch('/api/sessions/logout-all', {
      method: 'DELETE',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json'
      },
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`HTTP error response: ${errorText}`);
      
      // Try to parse the error as JSON
      try {
        const errorJson = JSON.parse(errorText);
        if (errorJson.requiresTOTP) {
          throw new Error('TOTP verification required');
        }
      } catch (e) {
        // Not JSON or other parsing error, continue with the original error
      }
      
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    
    const result = await response.json();
    
    if (!result.success) {
      throw new Error(result.message || 'Failed to terminate sessions');
    }
  } catch (error) {
    console.error('Error terminating all other sessions:', error);
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('Request timed out. Please try again.');
    }
    throw error;
  }
}

/**
 * Terminate all other sessions with TOTP verification
 * @param totpToken TOTP token for verification
 */
export async function terminateAllOtherSessionsWithTotp(totpToken: string): Promise<void> {
  try {
    console.log('Client: Attempting to terminate all other sessions with TOTP verification');
    
    // Use AbortController for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
    
    // Use the Next.js API route instead of direct API calls
    const response = await fetch('/api/sessions/logout-all', {
      method: 'DELETE',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ totpToken }),
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`HTTP error response: ${errorText}`);
      
      // Try to parse the error as JSON
      try {
        const errorJson = JSON.parse(errorText);
        if (errorJson.requiresTOTP) {
          throw new Error('TOTP verification required');
        }
        if (errorJson.error === 'Invalid TOTP token') {
          throw new Error('Invalid TOTP code');
        }
      } catch (e) {
        // Not JSON or other parsing error, continue with the original error
      }
      
      throw new Error(`HTTP error! Status: ${response.status}, Details: ${errorText}`);
    }
    
    const result = await response.json();
    
    if (!result.success) {
      console.error('API reported failure:', result);
      throw new Error(result.message || result.error || 'Failed to terminate other sessions');
    }
  } catch (error) {
    console.error('Error terminating other sessions with TOTP:', error);
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('Request timed out. Please try again.');
    }
    throw error;
  }
}
