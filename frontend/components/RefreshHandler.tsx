"use client"
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getRedirectTarget } from "@/lib/getRedirectTarget";

export default function RefreshHandler() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function refreshToken() {
      try {
        setLoading(true);
        const res = await fetch("/api/refresh", { method: "POST", credentials: "include" });
        if (res.ok) {
          const targetPath = getRedirectTarget();
          router.push(targetPath);
        } else {
          // Token refresh failed, redirect to login
          console.log("Token refresh failed, redirecting to login");
          router.refresh();
          router.push("/signin-org");
        }
      } catch (error) {
        console.error("Token refresh error:", error);
        router.refresh();
        router.push("/signin-org");
      } finally {
        setLoading(false);
      }
    }
    refreshToken();
  }, [router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-primary border-solid"></div>
          <span className="text-muted-foreground text-lg">Refreshing session...</span>
        </div>
      </div>
    );
  }

  return null;
}
