// app/api/totp/backup-codes/route.ts
const env = process.env.NODE_ENV || "development";

const API_URL =
  env === "development"
    ? "http://localhost:3001/api/v1"
    : process.env.NEXT_PUBLIC_API_URL2;

export const POST = async (req: Request) => {
  try {
    const body = await req.json();
    const userAgent = req.headers.get("User-Agent") || "unknown";

    const honoRes = await fetch(`${API_URL}/totp/backup-codes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: req.headers.get("cookie") || "",
        "User-Agent": userAgent,
      },
      body: JSON.stringify(body),
      credentials: "include",
    });

    const response = new Response(await honoRes.text(), {
      status: honoRes.status,
      headers: {
        "Content-Type": "application/json",
      },
    });

    return response;
  } catch (error) {
    console.error("TOTP backup codes error:", error);
    return new Response(JSON.stringify({ 
      success: false, 
      error: "Internal server error" 
    }), {
      status: 500,
      headers: {
        "Content-Type": "application/json",
      },
    });
  }
};
