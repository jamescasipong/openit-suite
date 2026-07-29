"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
import { Mail, ArrowRight, AlertCircle } from "lucide-react";
import { sendForgotPasswordEmail } from "../(pages)/forgot-password/actions";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await sendForgotPasswordEmail(email);

    if (result.error) {
      setError(result.message);
      setLoading(false);
    } else {
      setSuccess(true);
      setLoading(false);
      // Optionally redirect to a different page or show a success message
      // router.push("/some-success-page");
    }
  };
  return (
    <main className="flex-1 container max-w-md py-8 flex flex-col items-center justify-center">
      <Card className="w-full">
        <form onSubmit={handleSubmit}>
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl text-center">
              {success ? "Check your email" : "Reset password"}
            </CardTitle>
            <CardDescription className="text-center">
              {success
                ? `We've sent a password reset link to ${email}`
                : "Enter your email to receive a password reset link"}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {error && !success && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {!success ? (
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
                    value={email}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
            ) : (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  If you don't see the email, check your spam folder or
                  <Button
                    variant="link"
                    className="px-1 py-0 h-auto"
                    onClick={() => setSuccess(false)}
                  >
                    try another email address
                  </Button>
                  .
                </AlertDescription>
              </Alert>
            )}
          </CardContent>

          <CardFooter className="flex flex-col space-y-4">
            {!success ? (
              <>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? (
                    <>Sending reset link...</>
                  ) : (
                    <>
                      Send reset link
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>

                <div className="text-center text-sm text-muted-foreground">
                  <p>
                    Remember your password?{" "}
                    <Link
                      href="/signin"
                      className="text-primary hover:underline"
                    >
                      Sign in
                    </Link>
                  </p>
                </div>
              </>
            ) : (
              <Button
                type="button"
                className="w-full"
                onClick={() => router.push("/signin")}
              >
                Return to sign in
              </Button>
            )}
          </CardFooter>
        </form>
      </Card>
    </main>
  );
}
