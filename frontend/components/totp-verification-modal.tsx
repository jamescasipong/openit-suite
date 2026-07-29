"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { ReactNode } from "react";

interface TotpVerificationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onVerify: (token: string) => void;
  title?: string;
  description?: string;
  verifyButtonText?: string;
  icon?: ReactNode;
}

export function TotpVerificationModal({
  open,
  onOpenChange,
  onVerify,
  title = "Two-Factor Authentication",
  description = "Please enter your two-factor authentication code to continue.",
  verifyButtonText = "Verify",
  icon
}: TotpVerificationModalProps) {
  const [token, setToken] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!token.trim()) {
      toast.error("Please enter your authentication code");
      return;
    }

    // Validate that the token is 6 digits
    if (!/^\d{6}$/.test(token)) {
      toast.error("Authentication code must be 6 digits");
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      onVerify(token);
    } catch (error) {
      console.error("Error during TOTP verification:", error);
      toast.error("Verification failed. Please try again.");
    } finally {
      setIsSubmitting(false);
      setToken("");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {icon && <span>{icon}</span>}
            {title}
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="totp-token">Authentication code</Label>
              <Input
                id="totp-token"
                className="text-center tracking-widest text-lg"
                value={token}
                onChange={(e) => setToken(e.target.value.replace(/\D/g, '').slice(0, 6))}
                autoComplete="one-time-code"
                placeholder="000000"
                maxLength={6}
                pattern="\d{6}"
                disabled={isSubmitting}
                autoFocus
                required
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              type="submit" 
              disabled={isSubmitting || token.length !== 6}
              className="w-full"
            >
              {isSubmitting ? "Verifying..." : verifyButtonText}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
