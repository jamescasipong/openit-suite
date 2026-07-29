"use client";

import { useState } from "react";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ResendButtonProps {
  email: string;
}

export function ResendButton({ email }: ResendButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleResendVerification = async () => {
    setIsLoading(true);
    
    try {
      const response = await fetch("/api/user/resend-verification", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      if (response.ok) {
        alert("Verification email sent! Please check your inbox.");
      } else {
        alert("Failed to resend verification email. Please try again.");
      }
    } catch (error) {
      alert("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button 
      onClick={handleResendVerification} 
      className="w-full"
      disabled={isLoading}
    >
      <Mail className="mr-2 h-4 w-4" />
      {isLoading ? "Sending..." : "Resend Verification Email"}
    </Button>
  );
}