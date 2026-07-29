"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, AlertCircle, CheckCircle, Loader2 } from "lucide-react";
import { resetPassword, validateToken } from "./actions";
import { set } from "date-fns";

export default function ResetPasswordForm() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [tokenValid, setTokenValid] = useState(false);
  const [tokenLoading, setTokenLoading] = useState(true); // New loading state for token validation
  const [userId, setUserId] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleValidateToken = async (token: string) => {
    return await validateToken(token);
  };

  useEffect(() => {
    const token = searchParams.get("token") as string;
    setTokenLoading(true);
    handleValidateToken(token)
      .then((result: any) => {
        if (result.error) {
          setError(result.message);
          setTokenValid(false);
        } else {
          setTokenValid(true);
          setUserId(result.data.id);
        }
      })
      .finally(() => {
        setTokenLoading(false);
      });
  }, [searchParams]);

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
  };

  const handleConfirmPasswordChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setConfirmPassword(e.target.value);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      setLoading(false);
      return;
    }

    const response = await resetPassword(
      userId as string,
      password,
      searchParams.get("token") as string
    );
    if (response.error) {
      setError(response.message);
      setLoading(false);
    } else {
      setSuccess(true);
      setLoading(false);
      // Optionally redirect to sign in page or show success message
      // router.push("/signin");
    }
  };

  if (tokenLoading) {
    return (
      <main className="flex-1 container max-w-md py-8 flex flex-col items-center justify-center">
        <Card className="w-full">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl text-center">
              Verifying Reset Link
            </CardTitle>
            <CardDescription className="text-center">
              Please wait while we verify your password reset link...
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
          </CardContent>
        </Card>
      </main>
    );
  }

  if (!tokenValid) {
    return (
      <main className="flex-1 container max-w-md py-8 flex flex-col items-center justify-center">
        <Card className="w-full">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl text-center">
              Password Reset Failed
            </CardTitle>
            <CardDescription className="text-center">
              {error || "Invalid reset password link"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {error || "The password reset link is invalid or has expired."}
              </AlertDescription>
            </Alert>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <Button
              type="button"
              className="w-full"
              onClick={() => router.push("/forgot-password")}
            >
              Request new reset link
            </Button>
            <div className="text-center text-sm text-muted-foreground">
              <p>
                Remember your password?{" "}
                <Link href="/signin" className="text-primary hover:underline">
                  Sign in
                </Link>
              </p>
            </div>
          </CardFooter>
        </Card>
      </main>
    );
  }

  return (
    <main className="flex-1 container max-w-md py-8 flex flex-col items-center justify-center">
      <Card className="w-full">
        <form onSubmit={handleSubmit}>
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl text-center">
              {success ? "Password Updated" : "Reset Your Password"}
            </CardTitle>
            <CardDescription className="text-center">
              {success
                ? "Your password has been successfully updated."
                : "Enter a new password for your account"}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {error && !success && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {success && (
              <Alert>
                <CheckCircle className="h-4 w-4 text-green-500" />
                <AlertDescription>
                  You can now sign in with your new password.
                </AlertDescription>
              </Alert>
            )}

            {!success && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="password">New Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="password"
                      name="password"
                      type="password"
                      placeholder="••••••••"
                      className="pl-10"
                      value={password}
                      onChange={handlePasswordChange}
                      required
                      minLength={8}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      placeholder="••••••••"
                      className="pl-10"
                      value={confirmPassword}
                      onChange={handleConfirmPasswordChange}
                      required
                      minLength={8}
                    />
                  </div>
                </div>
              </>
            )}
          </CardContent>

          <CardFooter className="flex flex-col space-y-4">
            {!success ? (
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Updating password...
                  </>
                ) : (
                  "Reset Password"
                )}
              </Button>
            ) : (
              <Button
                type="button"
                className="w-full"
                onClick={() => router.push("/signin")}
              >
                Sign In
              </Button>
            )}
          </CardFooter>
        </form>
      </Card>
    </main>
  );
}
