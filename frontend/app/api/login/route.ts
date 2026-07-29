// app/api/login/route.ts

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
    const body = await req.json();
    const { searchParams } = new URL(req.url);
    const remember = searchParams.get("remember");
    const userAgent = req.headers.get("User-Agent") || "unknown";
    
    // Get the real client IP
    const clientIP = getClientIP(req);
    console.log("Client IP from login API:", clientIP);

    // Construct URL more safely
    const url = new URL(`${API_URL}/auth/signin`);
    if (remember) {
      url.searchParams.set("remember", remember);
    }

    const honoRes = await fetch(url.toString(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // Forward incoming cookies if present
        Cookie: req.headers.get("cookie") || "",
        "User-Agent": userAgent,
        // Forward the real client IP using multiple headers for compatibility
        "X-Forwarded-For": clientIP,
        "X-Real-IP": clientIP,
        "X-Client-IP": clientIP,
        "CF-Connecting-IP": clientIP,
        "True-Client-IP": clientIP,
      },
      body: JSON.stringify(body),
      credentials: "include",
    });

    // Get the Set-Cookie headers from the API response
    const setCookie = honoRes.headers.get("set-cookie");
    
    // Create our response
    const responseText = await honoRes.text();
    const response = new Response(responseText, {
      status: honoRes.status,
      headers: {
        "Content-Type": "application/json",
        // Add the Set-Cookie header if present
        ...(setCookie && { "Set-Cookie": setCookie }),
      },
    });

    return response;
  } catch (error) {
    console.error("Sign-in error:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: {
        "Content-Type": "application/json",
      },
    });
  }
};

export const GET = async (req: Request) => {
  const honoRes = await fetch(`${API_URL}/auth/signin`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
  });

  const setCookie = honoRes.headers.get("set-cookie");

  const response = new Response(await honoRes.text(), {
    status: honoRes.status,
  });

  if (setCookie) {
    response.headers.set("Set-Cookie", setCookie);
  }

  return response;
};