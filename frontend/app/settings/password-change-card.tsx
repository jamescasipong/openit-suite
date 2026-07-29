"use client";

import { useEffect, useState } from 'react';
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { changePassword, requestPasswordResetEmail } from './action';
import { useToast } from '@/hooks/use-toast';
import { AlertCircle, Check, Key, Mail } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export interface TotpStatusProps {
  isEnabled: boolean;
  enabledAt?: string;
}

interface PasswordChangeCardProps {
  totpStatus: TotpStatusProps | null;
}

export function PasswordChangeCard({ totpStatus }: PasswordChangeCardProps) {
  const { toast } = useToast();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [verifyMethod, setVerifyMethod] = useState<'password' | 'email' | 'totp'>('password');
  const [emailSent, setEmailSent] = useState(false);
  const [totpToken, setTotpToken] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccessMessage, setPasswordSuccessMessage] = useState('');

  const handleChangePassword = async () => {
    if (verifyMethod === 'password') {
      if (!currentPassword) {
        setPasswordError("Current password is required");
        return;
      }
      
      if (newPassword.length < 8) {
        setPasswordError("New password must be at least 8 characters");
        return;
      }
      
      if (newPassword !== confirmPassword) {
        setPasswordError("Passwords don't match");
        return;
      }
      
      setPasswordError('');
      setIsLoading(true);
      
      try {
        const result = await changePassword(currentPassword, newPassword);
        
        if (result.error) {
          setPasswordError(result.message);
          toast({
            title: "Password Change Failed",
            description: result.message,
            variant: "destructive",
          });
        } else {
          setPasswordSuccessMessage("Password changed successfully!");
          toast({
            title: "Password Changed",
            description: "Your password has been updated successfully.",
          });
          
          // Reset form
          setCurrentPassword('');
          setNewPassword('');
          setConfirmPassword('');
          
          // Clear success message after 5 seconds
          setTimeout(() => {
            setPasswordSuccessMessage('');
          }, 5000);
        }
      } catch (error) {
        console.error("Error changing password:", error);
        setPasswordError("An unexpected error occurred. Please try again.");
        toast({
          title: "Error",
          description: "Failed to change password. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    } else if (verifyMethod === 'email') {
      handleSendPasswordResetEmail();
    } else if (verifyMethod === 'totp') {
      // Handle TOTP verification here
      if (!totpToken || totpToken.length !== 6 || !/^\d+$/.test(totpToken)) {
        setPasswordError("Please enter a valid 6-digit TOTP code");
        return;
      }
      
      // TODO: Add API endpoint to verify TOTP and change password
      // This would require backend changes to support this flow
      toast({
        title: "Not Implemented",
        description: "TOTP verification for password change is not implemented yet.",
        variant: "destructive",
      });
    }
  };
  
  const handleSendPasswordResetEmail = async () => {
    setIsLoading(true);
    try {
      const result = await requestPasswordResetEmail();
      
      if (result.error) {
        toast({
          title: "Failed to Send Email",
          description: result.message,
          variant: "destructive",
        });
      } else {
        setEmailSent(true);
        toast({
          title: "Email Sent",
          description: "Please check your email for password reset instructions.",
        });
      }
    } catch (error) {
      console.error("Error sending password reset email:", error);
      toast({
        title: "Error",
        description: "Failed to send password reset email. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Change Password</CardTitle>
        <CardDescription>
          Update your password or request a password reset
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Verification Method Selection */}
        <div className="space-y-2">
          <Label>Verification Method</Label>
          <div className="flex flex-wrap gap-2">
            <Button 
              type="button" 
              variant={verifyMethod === 'password' ? 'default' : 'outline'}
              onClick={() => {
                setVerifyMethod('password');
                setEmailSent(false);
              }}
              className="flex items-center gap-2"
            >
              <Key className="h-4 w-4" />
              Current Password
            </Button>
            <Button 
              type="button" 
              variant={verifyMethod === 'email' ? 'default' : 'outline'}
              onClick={() => {
                setVerifyMethod('email');
                setEmailSent(false);
              }}
              className="flex items-center gap-2"
            >
              <Mail className="h-4 w-4" />
              Email Verification
            </Button>
            {totpStatus?.isEnabled && (
              <Button 
                type="button" 
                variant={verifyMethod === 'totp' ? 'default' : 'outline'}
                onClick={() => {
                  setVerifyMethod('totp');
                  setEmailSent(false);
                }}
                className="flex items-center gap-2"
              >
                <span className="font-mono">2FA</span>
                TOTP Verification
              </Button>
            )}
          </div>
        </div>

        {/* Current Password Method */}
        {verifyMethod === 'password' && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="current-password">Current Password</Label>
              <Input 
                id="current-password" 
                type="password" 
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="new-password">New Password</Label>
              <Input 
                id="new-password" 
                type="password" 
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm New Password</Label>
              <Input 
                id="confirm-password" 
                type="password" 
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          </div>
        )}

        {/* Email Method */}
        {verifyMethod === 'email' && (
          <div className="space-y-4">
            {!emailSent ? (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  We'll send you an email with a link to reset your password.
                </p>
              </div>
            ) : (
              <Alert>
                <Check className="h-4 w-4" />
                <AlertTitle>Email Sent!</AlertTitle>
                <AlertDescription>
                  Please check your email for instructions to reset your password.
                  If you don't see it in your inbox, please check your spam folder.
                </AlertDescription>
              </Alert>
            )}
          </div>
        )}

        {/* TOTP Method */}
        {verifyMethod === 'totp' && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="totp-token">Enter Your 2FA Code</Label>
              <Input 
                id="totp-token" 
                value={totpToken}
                onChange={(e) => setTotpToken(e.target.value)}
                placeholder="6-digit code"
                maxLength={6}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="new-password">New Password</Label>
              <Input 
                id="new-password" 
                type="password" 
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm New Password</Label>
              <Input 
                id="confirm-password" 
                type="password" 
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          </div>
        )}

        {/* Error Message */}
        {passwordError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{passwordError}</AlertDescription>
          </Alert>
        )}

        {/* Success Message */}
        {passwordSuccessMessage && (
          <Alert variant="default" className="bg-green-50 text-green-800 border-green-200">
            <Check className="h-4 w-4 text-green-600" />
            <AlertDescription>{passwordSuccessMessage}</AlertDescription>
          </Alert>
        )}
      </CardContent>
      <CardFooter>
        <Button 
          onClick={handleChangePassword}
          disabled={isLoading || (verifyMethod === 'email' && emailSent)}
        >
          {isLoading ? (
            <>
              <span className="animate-spin mr-2">⚪</span>
              {verifyMethod === 'email' ? 'Sending Email...' : 'Changing Password...'}
            </>
          ) : verifyMethod === 'email' ? (
            emailSent ? 'Email Sent' : 'Send Reset Email'
          ) : (
            'Change Password'
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
