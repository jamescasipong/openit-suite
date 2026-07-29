import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Utility function to get real client IP address
function getClientIP(request: NextRequest): string {
  // Check for forwarded IP from various proxy headers (Vercel, Cloudflare, etc.)
  const forwarded = request.headers.get('x-forwarded-for');
  const realIP = request.headers.get('x-real-ip');
  const clientIP = request.headers.get('x-client-ip');
  const cfConnectingIP = request.headers.get('cf-connecting-ip'); // Cloudflare
  const fastlyClientIP = request.headers.get('fastly-client-ip'); // Fastly
  const trueClientIP = request.headers.get('true-client-ip'); // Akamai
  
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
  
  // Fallback to request IP (might be proxy IP)
  return (request as any).ip || request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
}

// Define protected routes that require authentication
const protectedRoutes = [
  "/dashboard",
  "/settings",
  "/profile",
  "/notifications",
  "/employees",
  "/devices",
  "/tenants",
  "/signatures",
  "/asset-manager",
  "/help",
  "/docs"
];

// Define public routes accessible without authentication
// const publicRoutes = [
//   "/login",
//   "/register",
//   "/forgot-password",
//   "/reset-password",
//   "/forms",
//   "/signature",
// ];

// Special routes with unique handling
const specialRoutes = [
  "/asset-manager/signature", // Accessible both with and without auth
];

export async function middleware(request: NextRequest) {
  const token = request.cookies.get("token")?.value as string;
  const refreshToken = request.cookies.get("refresh_token")?.value;
  const customToken = request.cookies.get("custom-token")?.value;

  // Get the real client IP
  const clientIP = getClientIP(request);
  console.log("Client IP:", clientIP);
  console.log("customToken", customToken);

  const pathname = request.nextUrl.pathname;
  
  // Handle special routes first
  if (specialRoutes.some(route => pathname.startsWith(route))) {
    return NextResponse.next();
  }
  
  // Redirect legacy employee route
  if (pathname.startsWith("/employees")) {
    const response = NextResponse.redirect(new URL("/asset-manager/employees", request.url));
    
    return response;
  }




  // Handle auth state redirections for non-authenticated users
  if (!token) {
    // Always redirect to /signin-org with returnTo and state for /auth/login, /signin, and protected routes
    const isAuthLogin = pathname === "/auth/login" || pathname === "/signin";
    const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));
    if (isAuthLogin || isProtectedRoute) {
      // Create state token to prevent open redirects
      const stateToken = crypto.randomUUID();
      // Create the redirect URL with encoded return path and state
      const returnTo = encodeURIComponent(request.nextUrl.pathname + request.nextUrl.search);
      const redirectUrl = new URL("/signin-org", request.url);
      redirectUrl.searchParams.set("returnTo", returnTo);
      redirectUrl.searchParams.set("state", stateToken);
      const response = NextResponse.redirect(redirectUrl);
      // Set a temporary cookie with the state token that will be validated after login
      response.cookies.set({
        name: "auth_state",
        value: stateToken,
        httpOnly: false, // Allow JavaScript to read this cookie
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 600, // 10 minutes
        path: "/"
      });
      return response;
    }
    // Non-protected route, allow access but set need-refresh header
    const response = NextResponse.next();
    refreshToken && response.headers.set("need-refresh", "true");
    return response;
  }
  
  // From here, we're dealing with authenticated users

  // Redirect authenticated users with valid token away from any route starting with /signin or /auth pages
  if (token && pathname.startsWith("/signin")) {
    // Optionally, verify token validity here if needed
    const response = NextResponse.redirect(new URL("/dashboard", request.url));
    response.headers.delete("need-refresh");
    return response;
  }
  if (pathname.startsWith("/auth") || pathname === "/signup-org" || pathname === "/forgot-password") {
    const returnTo = request.nextUrl.searchParams.get('returnTo');
    const state = request.nextUrl.searchParams.get('state');
    if (returnTo && state) {
      return NextResponse.next();
    }
    const response = NextResponse.redirect(new URL("/dashboard", request.url));
    response.headers.delete("need-refresh")
    return response;
  }
  const env = process.env.NODE_ENV || "development";
  const API_URL = env === "development"
    ? "http://localhost:3001/api/v1"
    : (process.env.NEXT_PUBLIC_API_URL2 as string);
  // For all protected routes, verify the token
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));
  if (isProtectedRoute) {
    try {
      // Try to verify the current access token
      const verifyResponse = await fetch(`${API_URL}/verify-token`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          "User-Agent": request.headers.get("User-Agent") || "unknown",
          "X-Forwarded-For": clientIP,
          "X-Real-IP": clientIP,
          "X-Client-IP": clientIP,
        },
      });

      // If token is valid, allow access
      if (verifyResponse.ok) {
        const response = NextResponse.next();
        response.headers.set("authenticated", "true");
        return response;
      }
      
      // Handle token verification errors
      const errorData = await verifyResponse.json().catch(() => ({}));
        
      // Handle session termination specifically
      if (errorData.error === 'SESSION_TERMINATED') {
        console.log("Session terminated - cleaning up and redirecting");
        
        // Don't attempt to delete session since it's already terminated
        const response = NextResponse.redirect(new URL("/signin-org", request.url));
        response.cookies.delete("token");
        response.cookies.delete("refresh_token");
        response.cookies.delete("custom-token");
        response.headers.set("authenticated", "false");
        response.headers.set("session-terminated", "true");
        return response;
      }

      // If access token is invalid but we have a refresh token, try to refresh
      if (refreshToken) {
        try {
          console.log("Attempting to refresh token...");
          
          // Call our refresh token endpoint
          const refreshResponse = await fetch(`${request.nextUrl.origin}/api/refresh`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Cookie: request.headers.get("cookie") || "",
              "User-Agent": request.headers.get("User-Agent") || "unknown",
              "X-Forwarded-For": clientIP,
              "X-Real-IP": clientIP,
              "X-Client-IP": clientIP,
            },
          });

          if (refreshResponse.ok) {
            // Token refreshed successfully
            const refreshData = await refreshResponse.json();
            
            // Create a response that continues to the requested page
            const response = NextResponse.next();
            
            // Set the new access token cookie (server sets this, but we'll do it here too to be safe)
            if (refreshData.data?.token) {
              const maxAge = 60 * 60; // 1 hour
              response.cookies.set({
                name: "token",
                value: refreshData.data.token,
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "strict",
                maxAge,
                path: "/",
              });
            }
            
            response.headers.set("authenticated", "true");
            return response;
          } else {
            throw new Error("Failed to refresh token");
          }
        } catch (refreshError) {
          console.error("Token refresh error:", refreshError);
          
          // If refresh fails, force logout and redirect
          await fetch(`${API_URL}/delete-session`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              // Use existing tokens for deletion
              Cookie: request.headers.get("cookie") || "",
              "User-Agent": request.headers.get("User-Agent") || "unknown",
              "X-Forwarded-For": clientIP,
              "X-Real-IP": clientIP,
              "X-Client-IP": clientIP,
            },
          }).catch(e => console.error("Error deleting session:", e));
          
          // Clear all auth cookies and redirect to login
          const returnTo = encodeURIComponent(request.nextUrl.pathname + request.nextUrl.search);
          const stateToken = crypto.randomUUID();
          const redirectUrl = new URL("/signin-org", request.url);
          redirectUrl.searchParams.set("returnTo", returnTo);
          redirectUrl.searchParams.set("state", stateToken);
          
          const response = NextResponse.redirect(redirectUrl);
          response.cookies.delete("token");
          response.cookies.delete("refresh_token");
          response.cookies.delete("custom-token");
          response.cookies.set({
            name: "auth_state",
            value: stateToken,
            httpOnly: false,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 600, // 10 minutes
            path: "/"
          });
          response.headers.set("authenticated", "false");
          response.headers.set("token-expired", "true");
          return response;
        }
      } else {
        // No refresh token, redirect to login
        console.log("No refresh token available, redirecting to login");
        
        // Try to delete the session if possible
        await fetch(`${API_URL}/delete-session`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            "User-Agent": request.headers.get("User-Agent") || "unknown",
            "X-Forwarded-For": clientIP,
            "X-Real-IP": clientIP,
            "X-Client-IP": clientIP,
          },
        }).catch(e => console.error("Error deleting session:", e));
        
        // Redirect to login with return path
        const returnTo = encodeURIComponent(request.nextUrl.pathname + request.nextUrl.search);
        const stateToken = crypto.randomUUID();
        const redirectUrl = new URL("/signin-org", request.url);
        redirectUrl.searchParams.set("returnTo", returnTo);
        redirectUrl.searchParams.set("state", stateToken);
        
        const response = NextResponse.redirect(redirectUrl);
        response.cookies.delete("token");
        response.cookies.delete("refresh_token");
        response.cookies.delete("custom-token");
        response.cookies.set({
          name: "auth_state",
          value: stateToken,
          httpOnly: false,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          maxAge: 600, // 10 minutes
          path: "/"
        });
        response.headers.set("authenticated", "false");
        return response;
      }
    } catch (error) {
      console.error("Authentication error:", error);
      
      // Handle any unexpected errors
      await fetch(`${API_URL}/delete-session`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          "User-Agent": request.headers.get("User-Agent") || "unknown",
          "X-Forwarded-For": clientIP,
          "X-Real-IP": clientIP,
          "X-Client-IP": clientIP,
        },
      }).catch(e => console.error("Error deleting session:", e));
      
      // Clear invalid tokens and redirect to login with return path
      const returnTo = encodeURIComponent(request.nextUrl.pathname + request.nextUrl.search);
      const stateToken = crypto.randomUUID();
      const redirectUrl = new URL("/signin-org", request.url);
      redirectUrl.searchParams.set("returnTo", returnTo);
      redirectUrl.searchParams.set("state", stateToken);
      
      const response = NextResponse.redirect(redirectUrl);
      response.cookies.delete("token");
      response.cookies.delete("refresh_token");
      response.cookies.delete("custom-token");
      response.cookies.set({
        name: "auth_state",
        value: stateToken,
        httpOnly: false,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 600, // 10 minutes
        path: "/"
      });
      response.headers.set("authenticated", "false");
      response.headers.set("auth-error", "true");
      return response;
    }
  }

  // Default: allow access to non-protected routes for authenticated users
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};