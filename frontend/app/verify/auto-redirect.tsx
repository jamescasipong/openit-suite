"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface AutoRedirectProps {
  redirectUrl: string;
  delay?: number;
}

export function AutoRedirect({ redirectUrl, delay = 5000 }: AutoRedirectProps) {
  const router = useRouter();
  const [countdown, setCountdown] = useState(Math.floor(delay / 1000));

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          router.push(redirectUrl);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [redirectUrl, router]);

  return null; // This component doesn't render anything visible
}