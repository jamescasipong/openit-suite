"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";

/**
 * AuthChecker component that runs on protected routes to verify authentication
 * and handle token expiry gracefully
 */
export default function AuthChecker({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isChecking, setIsChecking] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Define routes that don't require authentication
  const publicRoutes = [
    "/signin-org",
    "/signup-org", 
    "/forgot-password",
    "/reset-password",
    "/verify",
    "/home",
    "/404",
    "/forms", // Public forms
    "/asset-manager/signature" // Public signature access
  ];

  // Check if current route is public
  const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route));

  useEffect(() => {
    // Skip auth check for public routes
    if (isPublicRoute) {
      setIsAuthenticated(true);
      setIsChecking(false);
      return;
    }

    async function checkAuth() {
      try {
        // Try to make a request to verify token
        const response = await fetch("/api/verify-auth", {
          method: "GET",
          credentials: "include"
        });

        if (response.ok) {
          setIsAuthenticated(true);
        } else if (response.status === 401) {
          // Try to refresh token
          console.log("Token expired, attempting refresh...");
          const refreshResponse = await fetch("/api/refresh", {
            method: "POST",
            credentials: "include"
          });

          if (refreshResponse.ok) {
            console.log("Token refreshed successfully");
            setIsAuthenticated(true);
          } else {
            console.log("Token refresh failed, redirecting to login");
            // Clear any stale cookies
            document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT";
            document.cookie = "refresh_token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT";
            
            router.refresh();
            router.replace("/signin-org");
            return;
          }
        } else {
          // Other error, redirect to login
          router.push("/signin-org");
          return;
        }
      } catch (error) {
        console.error("Auth check failed:", error);
        router.push("/signin-org");
        return;
      } finally {
        setIsChecking(false);
      }
    }

    checkAuth();
  }, [pathname, router, isPublicRoute]);

  // Show loading for protected routes while checking auth
  if (!isPublicRoute && isChecking) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-primary border-solid"></div>
          <span className="text-muted-foreground text-lg">Verifying authentication...</span>
        </div>
      </div>
    );
  }

  // Show content if authenticated or on public route
  if (isAuthenticated || isPublicRoute) {
    return <>{children}</>;
  }

  // This shouldn't happen, but just in case
  return null;
}
