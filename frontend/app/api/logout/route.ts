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

export const POST = async (req: Request) => {
  const message = {
    message: "Logout successful",
  };

  const env = process.env.NODE_ENV || "development";

  const API_URL =
    env === "development"
      ? "http://localhost:3001/api/v1"
      : process.env.NEXT_PUBLIC_API_URL2;

  // Get the real client IP
  const clientIP = getClientIP(req);
  console.log("Client IP from logout API:", clientIP);

  const honoRes = await fetch(`${API_URL}/auth/signout`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      cookie: req.headers.get("cookie") || "",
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
    return new Response("Logout failed", { status: honoRes.status });
  }

  const response = new Response(JSON.stringify(message), {
    status: 200,
  });

  response.headers.set(
    "set-cookie",
    "token=; Path=/; HttpOnly; SameSite=None; Secure; Max-Age=0"
  );

  return response;
};
