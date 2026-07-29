// app/api/refresh/route.ts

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

export const POST = async (req: Request) => {
  try {
    // Get the real client IP
    const clientIP = getClientIP(req);
    console.log("Client IP from refresh API:", clientIP);
    
    // Construct URL for token refresh
    const url = `${API_URL}/auth/refresh`;
    
    // Forward the request with all cookies (including refresh token)
    const honoRes = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // Forward incoming cookies including refresh token
        Cookie: req.headers.get("cookie") || "",
        "User-Agent": req.headers.get("User-Agent") || "unknown",
        // Forward the real client IP using multiple headers for compatibility
        "X-Forwarded-For": clientIP,
        "X-Real-IP": clientIP,
        "X-Client-IP": clientIP,
        "CF-Connecting-IP": clientIP,
        "True-Client-IP": clientIP,
      },
      credentials: "include",
    });

    if (!honoRes.ok) {
      return new Response(await honoRes.text(), {
        status: honoRes.status,
        headers: {
            'Set-Cookie': 'refresh_token=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax',
            'Content-Type': 'application/json',
        },
    });
    }

    // Get any Set-Cookie headers from the API response
    const setCookie = honoRes.headers.get("set-cookie");
    
    // Create a new response with the same body and status
    const response = new Response(await honoRes.text(), {
      status: honoRes.status,
      headers: {
        // Copy the Set-Cookie header if present
        ...(setCookie && { "Set-Cookie": setCookie }),
      },
    });

    return response;
  } catch (error) {
    console.error("Token refresh error:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: {
        "Content-Type": "application/json",
      },
    });
  }
};
