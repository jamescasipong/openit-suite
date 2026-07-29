"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Logo } from "@/components/ui/logo";
import { signIn } from "../action";
import { toast } from "sonner";
// import { PersistentLoginLimiter } from "../../../lib/persistentLoginLimiter";


export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  // const loginLimiter = new PersistentLoginLimiter(5, 10 * 60 * 1000); // 5 attempts every 10 minutes

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    // if (!loginLimiter.canAttempt()) {
    //   const timeLeft = loginLimiter.getTimeUntilNextAttempt();
    //   const minutesLeft = Math.ceil(timeLeft / (60 * 1000));
    //   toast.error("Please wait " + minutesLeft + " minutes before trying again.", {
    //     description: "Too many login attempts. Please try again later.",
    //   });
    //   return;
    // }

    setIsLoading(true);

    try {
      toast.loading("Signing in...", {
        description: "Please wait while we log you in.",
      });
      await signIn(email, password, rememberMe);
      toast.dismiss();
      toast.success("Login successful", {
        description: "Welcome back!",
      });

      router.push("/dashboard");
    } catch (error: any) {
      toast.dismiss();

      const errorMessage = await error.response?.data;

      if (errorMessage.error === "User not found") {
        toast.error("Credentials are not valid", {
          description: "User does not exist. Please check your email and password.",
        });
      }

      if (errorMessage.error === "Invalid password") {
        toast.error("Credentials are not valid", {
          description: "Invalid password. Please check your email and password.",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <CardHeader className="space-y-3">
        <div className="flex justify-center">
          <Logo className="h-12 w-32" />
        </div>
        <CardTitle className="text-2xl text-center">Sign In</CardTitle>
        <CardDescription className="text-center">
          Enter your credentials to access the IT Management Suite
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="name@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link
              href="/forgot-password"
              className="text-xs text-primary hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4 text-muted-foreground" />
              ) : (
                <Eye className="h-4 w-4 text-muted-foreground" />
              )}
              <span className="sr-only">
                {showPassword ? "Hide password" : "Show password"}
              </span>
            </Button>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox
            id="remember"
            checked={rememberMe}
            onCheckedChange={(checked) => setRememberMe(checked === true)}
          />
          <Label htmlFor="remember" className="text-sm font-normal">
            Remember me for 30 days
          </Label>
        </div>
      </CardContent>
      <CardFooter className="flex flex-col">
        <Button
          className="w-full bg-orange-500 hover:bg-orange-600"
          type="submit"
          disabled={isLoading}
        >
          {isLoading ? "Signing in..." : "Sign In"}
        </Button>
        <p className="mt-4 text-center text-sm text-muted-foreground">
          Don't have an account?{" "}
          <Link
            href="/register"
            className="text-orange-500 hover:underline"
          >
            Sign up
          </Link>
        </p>
      </CardFooter>
    </form>
  );
}
