import { redirect } from "next/navigation";
import Link from "next/link";
import { CheckCircle, XCircle, Mail, ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { verifyTokenAction } from "./action";
import { AutoRedirect } from "./auto-redirect";
import { ResendButton } from "./resend-button";

type VerificationStatus =
  | "success"
  | "error"
  | "expired"
  | "invalid"
  | "alreadyVerified";

interface VerificationResult {
  success: boolean;
  message: string;
  email?: string;
  redirectUrl?: string;
}

interface PageProps {
  searchParams: {
    token?: string;
  };
}

export default async function VerifyPage({ searchParams }: PageProps) {
  const token = searchParams.token;

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md space-y-8">
          <Card className="w-full max-w-md mx-auto">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
                <XCircle className="h-8 w-8 text-red-600" />
              </div>
              <CardTitle className="text-red-900">
                Invalid Verification Link
              </CardTitle>
              <CardDescription>
                No verification token provided
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <Alert variant="destructive">
                <XCircle className="h-4 w-4" />
                <AlertTitle>Invalid Token</AlertTitle>
                <AlertDescription>
                  The verification link appears to be corrupted or invalid.
                </AlertDescription>
              </Alert>
              <div className="flex flex-col gap-2">
                <Button variant="outline" asChild className="w-full">
                  <Link href="/signup-org">Create New Account</Link>
                </Button>
                <Button variant="ghost" asChild className="w-full">
                  <Link href="/signin-org">Back to Login</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Verify the token
  const response = await verifyTokenAction(token);
  
  let status: VerificationStatus;
  let result: VerificationResult;

  if (response.error) {
    if (response.message === "Invalid token or token has expired") {
      status = "invalid";
      result = {
        success: false,
        message: response.message || "The verification token is invalid.",
      };
    } else if (response.message === "User already verified") {
      status = "alreadyVerified";
      result = {
        success: true,
        message: "This email is already verified.",
        email: response.data?.email || "",
        redirectUrl: response.data?.redirectUrl || "/signin-org",
      };
    } else {
      status = "error";
      result = {
        success: false,
        message: "An error occurred during verification.",
      };
    }
  } else {
    status = "success";
    result = {
      success: true,
      message: response.message || "Email verified successfully!",
      email: response.data?.email,
      redirectUrl: response.data?.redirectUrl || "/signin-org",
    };
  }

  const renderContent = () => {
    switch (status) {
      case "success":
        return (
          <Card className="w-full max-w-md mx-auto">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <CardTitle className="text-green-900">Email Verified!</CardTitle>
              <CardDescription>{result.message}</CardDescription>
              {result.email && (
                <p className="text-sm text-muted-foreground mt-2">
                  Verified email:{" "}
                  <span className="font-medium">{result.email}</span>
                </p>
              )}
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <Alert>
                <ArrowRight className="h-4 w-4" />
                <AlertTitle>Redirecting automatically</AlertTitle>
                <AlertDescription>
                  You will be redirected to the login page in 5 seconds...
                </AlertDescription>
              </Alert>
              <div className="flex flex-col gap-2">
                <Button asChild className="w-full">
                  <Link href={result.redirectUrl || "/signin-org"}>
                    Continue to Login
                  </Link>
                </Button>
                <Button variant="outline" asChild className="w-full">
                  <Link href="/dashboard">Go to Dashboard</Link>
                </Button>
              </div>
              <AutoRedirect redirectUrl={result.redirectUrl || "/signin-org"} />
            </CardContent>
          </Card>
        );

      case "expired":
        return (
          <Card className="w-full max-w-md mx-auto">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-yellow-100">
                <XCircle className="h-8 w-8 text-yellow-600" />
              </div>
              <CardTitle className="text-yellow-900">
                Verification Link Expired
              </CardTitle>
              <CardDescription>
                {result.message || "This verification link has expired."}
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <Alert variant="destructive">
                <Mail className="h-4 w-4" />
                <AlertTitle>Link Expired</AlertTitle>
                <AlertDescription>
                  Verification links expire after 7 days for security reasons.
                </AlertDescription>
              </Alert>
              <div className="flex flex-col gap-2">
                {result.email && (
                  <ResendButton email={result.email} />
                )}
                <Button variant="outline" asChild className="w-full">
                  <Link href="/signup-org">Create New Account</Link>
                </Button>
                <Button variant="ghost" asChild className="w-full">
                  <Link href="/signin-org">Back to Login</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        );

      case "invalid":
        return (
          <Card className="w-full max-w-md mx-auto">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
                <XCircle className="h-8 w-8 text-red-600" />
              </div>
              <CardTitle className="text-red-900">
                Invalid Verification Link
              </CardTitle>
              <CardDescription>
                {result.message ||
                  "This verification link is invalid or malformed."}
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <Alert variant="destructive">
                <XCircle className="h-4 w-4" />
                <AlertTitle>Invalid Token</AlertTitle>
                <AlertDescription>
                  The verification link appears to be corrupted or invalid.
                </AlertDescription>
              </Alert>
              <div className="flex flex-col gap-2">
                <Button variant="outline" asChild className="w-full">
                  <Link href="/signup-org">Create New Account</Link>
                </Button>
                <Button variant="ghost" asChild className="w-full">
                  <Link href="/signin-org">Back to Login</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        );

      case "alreadyVerified":
        return (
          <Card className="w-full max-w-md mx-auto">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <CardTitle className="text-green-900">
                Email Already Verified
              </CardTitle>
              <CardDescription>
                {result.message || "This email is already verified."}
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <Alert variant="default">
                <Mail className="h-4 w-4" />
                <AlertTitle>Already Verified</AlertTitle>
                <AlertDescription>
                  You can now log in with this email.
                </AlertDescription>
              </Alert>
              <div className="flex flex-col gap-2">
                <Button asChild className="w-full">
                  <Link href="/signin-org">Go to Login</Link>
                </Button>
                <Button variant="outline" asChild className="w-full">
                  <Link href="/dashboard">Go to Dashboard</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        );

      case "error":
      default:
        return (
          <Card className="w-full max-w-md mx-auto">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
                <XCircle className="h-8 w-8 text-red-600" />
              </div>
              <CardTitle className="text-red-900">
                Verification Failed
              </CardTitle>
              <CardDescription>
                {result.message || "An error occurred during verification."}
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <Alert variant="destructive">
                <XCircle className="h-4 w-4" />
                <AlertTitle>Verification Error</AlertTitle>
                <AlertDescription>
                  Please try again or contact support if the problem persists.
                </AlertDescription>
              </Alert>
              <div className="flex flex-col gap-2">
                <Button variant="outline" asChild className="w-full">
                  <Link href="/signup-org">Create New Account</Link>
                </Button>
                <Button variant="ghost" asChild className="w-full">
                  <Link href="/signin-org">Back to Login</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        );
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">{renderContent()}</div>
    </div>
  );
}