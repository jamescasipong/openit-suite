// app/api/verify-auth/route.ts

// Utility function to get real client IP address
function getClientIP(req: Request): string {
  // Check for forwarded IP from various proxy headers (Vercel, Cloudflare, etc.)
  const forwarded = req.headers.get('x-forwarded-for');
  const realIP = req.headers.get('x-real-ip');
  const clientIP = req.headers.get('x-client-ip');
  const cfConnectingIP = req.headers.get('cf-connecting-ip'); // Cloudflare
  const fastlyClientIP = req.headers.get('fastly-client-ip'); // Fastly
  const trueClientIP = req.headers.get('true-client-ip'); // Akamai
  
  // Try different headers in order of preference
  if (cfConnectingIP) return cfConnectingIP;
  if (trueClientIP) return trueClientIP;
  if (fastlyClientIP) return fastlyClientIP;
  if (realIP) return realIP;
  if (clientIP) return clientIP;
  if (forwarded) {
    // x-forwarded-for can contain multiple IPs, get the first one (original client)
    return forwarded.split(',')[0].trim();
  }
  
  // Fallback
  return 'unknown';
}

const env = process.env.NODE_ENV || "development";

const API_URL =
  env === "development"
    ? "http://localhost:3001/api/v1"
    : process.env.NEXT_PUBLIC_API_URL2;

export const GET = async (req: Request) => {
  try {
    // Get the real client IP
    const clientIP = getClientIP(req);
    
    // Extract token from cookies
    const cookieHeader = req.headers.get("cookie");
    const tokenMatch = cookieHeader?.match(/token=([^;]+)/);
    const token = tokenMatch?.[1];

    if (!token) {
      return new Response(JSON.stringify({ error: "No token found" }), {
        status: 401,
        headers: {
          "Content-Type": "application/json",
        },
      });
    }
    
    // Verify token with backend API
    const url = `${API_URL}/verify-token`;
    
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        "User-Agent": req.headers.get("User-Agent") || "unknown",
        // Forward the real client IP using multiple headers for compatibility
        "X-Forwarded-For": clientIP,
        "X-Real-IP": clientIP,
        "X-Client-IP": clientIP,
      },
    });

    if (response.ok) {
      const data = await response.json();
      return new Response(JSON.stringify(data), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
        },
      });
    } else {
      // Forward the error response from the backend
      const errorData = await response.json().catch(() => ({}));
      return new Response(JSON.stringify(errorData), {
        status: response.status,
        headers: {
          "Content-Type": "application/json",
        },
      });
    }
  } catch (error) {
    console.error("Auth verification error:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: {
        "Content-Type": "application/json",
      },
    });
  }
};
