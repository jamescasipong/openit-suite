"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Lock, Mail, AlertCircle, Shield } from "lucide-react";
import { useState, useEffect, Suspense } from "react";
import { useSession, signIn, signOut } from "next-auth/react"
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { PersistentLoginLimiter } from "../../../../lib/PersistentLoginLimiter";
import { signIn as signInAction } from "../../action";
import { useSignin } from "../../hooks/state/useSignin";
import { ApiError } from "@/errors";
import useChangeTitle from "@/hooks/changeTitle";

function SignInForm() {
  useChangeTitle("Sign In");
  const router = useRouter();
  const searchParams = useSearchParams();
  const signin = useSignin();
  const {loading, setLoading} = signin;
  const { error, setError } = signin;
  const { showTotpInput, setShowTotpInput } = signin;
  const { formData, setFormData } = signin;
  
  // Get returnTo and state from URL params
  const returnTo = searchParams.get('returnTo');
  const stateParam = searchParams.get('state');
  const handleInputChange = (e: any) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    setError(""); // Clear error when input changes
  };

  const handleCheckboxChange = (checked: any) => {
    setFormData({
      ...formData,
      rememberMe: checked,
    });
  };

  const validateForm = () => {
    if (!formData.email.trim()) return "Email is required";
    if (!formData.email.includes("@")) return "Valid email is required";
    if (!formData.password) return "Password is required";
    if (showTotpInput && !formData.totpToken.trim()) return "Authenticator code is required";
    return null;
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    try {
      toast.loading("Signing in...", {
        description: "Please wait while we log you in.",
      });
      
      // Call signin with TOTP token if available
      const result = await signInAction(
        formData.email, 
        formData.password, 
        formData.rememberMe,
        formData.totpToken || undefined
      );

      // Check if TOTP is required
      if (result?.requiresTotp) {
        setShowTotpInput(true);
        setError(""); // Clear any previous errors
        toast.dismiss();
        toast.info("Two-factor authentication required", {
          description: "Please enter your authenticator code to continue.",
        });
        return;
      }

      toast.dismiss();
      
      // Handle redirect after successful login
      const cookies = document.cookie.split(';').reduce((acc, cookie) => {
        const [key, value] = cookie.trim().split('=');
        if (key && value) {
          acc[key.trim()] = decodeURIComponent(value);
        }
        return acc;
      }, {} as {[key: string]: string});
      
      const storedState = cookies['auth_state'];
      
      // Determine target path
      let targetPath = "/dashboard";
      
      // If we have a return URL and valid state token, redirect there
      if (returnTo && stateParam && storedState === stateParam) {
        const decodedReturnTo = decodeURIComponent(returnTo);
        // Only redirect to internal paths
        if (decodedReturnTo.startsWith('/')) {
          targetPath = decodedReturnTo;
        }
      }
      
      toast.success("Login successful", {
        description: targetPath !== "/dashboard" ? "Redirecting you back..." : "Welcome back!",
      });
      
      // Use window.location for immediate redirect to avoid middleware conflicts
      window.location.href = targetPath;
      
    } catch (error: any) {
      toast.dismiss();
      
      // Handle different error types
      const errorMessage = error.response?.data?.error || error.response?.data?.message || "An error occurred during login.";
      setError(errorMessage);
      
      // Reset TOTP form if invalid token
      if (errorMessage.includes("TOTP") || errorMessage.includes("backup code")) {
        setFormData({
          ...formData,
          totpToken: ""
        });
      }
      
      setTimeout(() => {
        setError(""); // Clear error after 5 seconds
      }, 5000);

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="container py-4">
        <div className="flex items-center justify-between">
          <Link href="/home" className="flex items-center gap-2">
            <Logo />
            <span className="font-semibold text-lg hidden sm:inline">IT Management Suite</span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-muted-foreground text-sm hidden sm:inline">
              New to IT Management Suite?
            </span>
            <Button variant="outline" asChild>
              <Link href="/signup-org">Create Account</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 container max-w-md py-8 flex flex-col items-center justify-center">
        <Card className="w-full">
          <form onSubmit={handleSubmit}>
            <CardHeader className="space-y-1">
              <CardTitle className="text-2xl text-center">
                {showTotpInput ? "Two-Factor Authentication" : "Sign in"}
              </CardTitle>
              <CardDescription className="text-center">
                {showTotpInput 
                  ? "Enter the 6-digit code from your authenticator app or a backup code"
                  : "Enter your credentials to access your account"
                }
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {!showTotpInput ? (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="name@company.com"
                        className="pl-10"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="password">Password</Label>
                      <Link
                        href="/forgot-password"
                        className="text-sm font-medium text-primary hover:underline"
                      >
                        Forgot password?
                      </Link>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="password"
                        name="password"
                        type="password"
                        placeholder="••••••••"
                        className="pl-10"
                        value={formData.password}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="remember"
                      checked={formData.rememberMe}
                      onCheckedChange={handleCheckboxChange}
                    />
                    <Label
                      htmlFor="remember"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      Remember me for 30 days
                    </Label>
                  </div>
                </>
              ) : (
                <>
                  <div className="text-center mb-4">
                    <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-3">
                      <Shield className="h-6 w-6 text-primary" />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Signing in as <strong>{formData.email}</strong>
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="totpToken">Authentication Code</Label>
                    <div className="relative">
                      <Shield className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="totpToken"
                        name="totpToken"
                        type="text"
                        placeholder="Enter 6-digit code or backup code"
                        className="pl-10 text-center tracking-widest"
                        value={formData.totpToken}
                        onChange={handleInputChange}
                        maxLength={12}
                        autoComplete="one-time-code"
                        autoFocus
                        required
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Enter the 6-digit code from your authenticator app, or use one of your backup codes.
                    </p>
                  </div>

                  <Button 
                    type="button" 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      setShowTotpInput(false);
                      setFormData({
                        ...formData,
                        totpToken: ""
                      });
                      setError("");
                    }}
                    className="w-full"
                  >
                    Back to Login
                  </Button>
                </>
              )}
            </CardContent>

            <CardFooter className="flex flex-col space-y-4">
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                  <>Verifying...</>
                ) : showTotpInput ? (
                  <>
                    Verify Code
                    <Shield className="ml-2 h-4 w-4" />
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>

              

              <div className="grid grid-cols-2 gap-4">
                {/* <Button onClick={() => {}} variant="outline" type="button" className="w-full">
                  <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                    <path
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      fill="#4285F4"
                    />
                    <path
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      fill="#34A853"
                    />
                    <path
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      fill="#EA4335"
                    />
                  </svg>
                  Google
                </Button>
                
                <Button onClick={() => {
                  toast.info("Coming soon!")
                }} variant="outline" type="button" className="w-full">
                  <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M1 1h10v10H1z" fill="#F25022" />
                    <path d="M1 13h10v10H1z" fill="#7FBA00" />
                    <path d="M13 13h10v10H13z" fill="#FFB900" />
                    <path d="M13 1h10v10H13z" fill="#00A4EF" />
                  </svg>
                  Microsoft
                </Button> */}
              </div>

              {/* Demo credential hint - remove in production */}
              <div className="text-center text-xs text-muted-foreground mt-4">
                <p>Demo credentials: armynavy@example.com / password</p>
              </div>
            </CardFooter>
          </form>
        </Card>
      </main>

      <footer className="py-6 border-t">
        <div className="container flex flex-col md:flex-row items-center justify-center gap-4">
          <p className="text-center text-sm text-muted-foreground md:text-left">
            &copy; {new Date().getFullYear()} IT Management Suite. All rights
            reserved.
          </p>
          {/* <div className="flex gap-4">
            <Link
              href="/help"
              className="text-sm text-muted-foreground hover:underline"
            >
              Help
            </Link>
            <Link
              href="/privacy"
              className="text-sm text-muted-foreground hover:underline"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="text-sm text-muted-foreground hover:underline"
            >
              Terms
            </Link>
          </div> */}
        </div>
      </footer>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading...</p>
        </div>
      </div>
    }>
      <SignInForm />
    </Suspense>
  );
}
