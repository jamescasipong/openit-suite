// app/api/sessions/[id]/route.ts
import { getTotpStatus } from "@/lib/totp-api";

const env = process.env.NODE_ENV || "development";
const API_URL = env === "development"
  ? "http://localhost:3001/api/v1"
  : process.env.NEXT_PUBLIC_API_URL2;

export const DELETE = async (req: Request, { params }: { params: { id: string } }) => {
  try {
    const { id } = params;
    
    console.log(`Terminating session with ID: ${id}`);
    console.log(`API URL: ${API_URL}/sessions/${id}`);
    console.log('Cookies being forwarded:', req.headers.get('cookie') || 'No cookies');
    
    // Check if body contains TOTP token
    let totpToken: string | undefined;
    let body = {};
    
    try {
      body = await req.json();
      totpToken = (body as any).totpToken;
    } catch (e) {
      // No JSON body or invalid JSON, that's okay
    }
    
    // Get TOTP status
    const totpStatus = await getTotpStatus();
    
    // If TOTP is enabled, verify token
    if (totpStatus.success && totpStatus.data?.isEnabled && !totpToken) {
      return new Response(JSON.stringify({ 
        success: false,
        error: "TOTP verification required",
        requiresTOTP: true
      }), { 
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Forward request to the backend API
    const apiResponse = await fetch(`${API_URL}/sessions/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        // Forward the cookies for authentication
        Cookie: req.headers.get('cookie') || '',
      },
      credentials: 'include',
      body: totpToken ? JSON.stringify({ totpToken }) : undefined
    });

    console.log(`API response status: ${apiResponse.status}`);
    
    // Get response data
    let responseData;
    try {
      responseData = await apiResponse.json();
      console.log('API response data:', responseData);
    } catch (parseError) {
      const textResponse = await apiResponse.text();
      console.error('Failed to parse JSON response:', textResponse);
      responseData = { 
        success: false, 
        error: 'Invalid JSON response from API', 
        details: textResponse.substring(0, 500) // Truncate long responses
      };
    }
    
    // Forward the response from the API
    return new Response(JSON.stringify(responseData), {
      status: apiResponse.status,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    console.error('Error terminating session:', error);
    return new Response(JSON.stringify({ 
      success: false, 
      error: 'Failed to terminate session',
      message: error instanceof Error ? error.message : 'Unknown error' 
    }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }
};
