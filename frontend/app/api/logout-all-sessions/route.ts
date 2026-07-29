// app/api/logout-all-sessions/route.ts
const env = process.env.NODE_ENV || "development";
const API_URL = env === "development"
  ? "http://localhost:3001/api/v1"
  : process.env.NEXT_PUBLIC_API_URL2;

export const DELETE = async (req: Request) => {
  try {
    console.log('Logout all sessions: Forwarding request to backend API');
    console.log(`API URL: ${API_URL}/sessions/logout-all`);
    console.log('Cookies being forwarded:', req.headers.get('cookie') || 'No cookies');
    
    // Forward request to the backend API
    const apiResponse = await fetch(`${API_URL}/sessions/logout-all`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        // Forward the cookies for authentication
        Cookie: req.headers.get('cookie') || '',
      },
      credentials: 'include',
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
    console.error('Error logging out all sessions:', error);
    return new Response(JSON.stringify({ 
      success: false, 
      error: 'Failed to log out all sessions',
      message: error instanceof Error ? error.message : 'Unknown error' 
    }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }
};
