"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  CircleDot,
  Lock,
  Mail,
  Users,
  User,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "sonner";
import { createAccountByInvite, createAccountWithTenant } from "../actions";
import useChangeTitle from "@/hooks/changeTitle";

export default function SignUpPage() {
  useChangeTitle("Sign Up");
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    // User details
    username: "",
    email: "",
    password: "",
    confirmPassword: "",

    // Organization details
    tenantName: "",
    orgSize: "",
    industry: "",
    orgType: "new", // 'new' or 'existing'
    inviteCode: "",
    // Plan selection
    selectedPlan: "professional",
  });

  const handleInputChange = (e: any) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleOrgTypeChange = (value: any) => {
    setFormData({
      ...formData,
      orgType: value,
    });
  };

  const handlePlanChange = (value: any) => {
    setFormData({
      ...formData,
      selectedPlan: value,
    });
  };

  const handleSelectChange = (name: any, value: any) => {
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const validateStep1 = () => {
    // Basic validation for step 1
    if (!formData.username.trim()) return "Username is required";
    if (!formData.email.trim()) return "Email is required";
    if (!formData.email.includes("@")) return "Valid email is required";
    if (formData.password.length < 8)
      return "Password must be at least 8 characters";
    if (formData.password !== formData.confirmPassword)
      return "Passwords don't match";
    return null;
  };

  const validateStep2 = () => {
    // Basic validation for step 2
    if (formData.orgType === "new" && !formData.tenantName.trim())
      return "Organization name is required";
    if (formData.orgType === "new" && !formData.industry)
      return "Industry is required";
    if (formData.orgType === "new" && !formData.orgSize)
      return "Organization size is required";
    return null;
  };

  const nextStep = () => {
    let error = null;

    if (step === 1) {
      error = validateStep1();
    } else if (step === 2) {
      error = validateStep2();
    }

    if (error) {
      toast.error("Please fix the following issue:", {
        description: error,
      });
      return;
    }

    if (step < 2) {
      setStep(step + 1);
    } else {
      handleSubmit();
    }
  };

  const prevStep = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);

    const requestBody =
      formData.orgType == "new"
        ? {
            tenantName: formData.tenantName,
            email: formData.email,
            password: formData.password,
            username: formData.username,
          }
        : {
            email: formData.email,
            password: formData.password,
            username: formData.username,
            inviteCode: formData.inviteCode,
          };

    toast.loading("Creating your account...", {
      description: "Please wait while we set up your account.",
    });

    const response =
      formData.orgType == "new"
        ? await createAccountWithTenant(requestBody)
        : await createAccountByInvite(requestBody);

    if (response.error) {
      toast.dismiss();
      toast.error(response?.message, {
        description: "Please check your details and try again.",
      });
      setLoading(false);
      return;
    }
    toast.dismiss();
    setSuccess(true);
    toast.success("Account created successfully!", {
      description: "Please check your email to verify your account.",
    });
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col transition-colors">
      <header className="container py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Logo />
            <span className="font-semibold text-lg">IT Management Suite</span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-muted-foreground text-sm">
              Already have an account?
            </span>
            <Button variant="outline" asChild>
              <Link href="/signin-org">Sign In</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 container max-w-screen-md py-8 flex flex-col items-center justify-center">
        {success ? (
          <Card className="w-full max-w-md mx-auto text-center">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center space-y-4">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8 text-green-600" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-2xl font-semibold text-green-600">
                    Successfully Created!
                  </h2>
                  <p className="text-muted-foreground">
                    Please verify your account that was sent on your email! If not received, please check your spam or trash folder.
                  </p>
                </div>
                <div className="text-sm text-muted-foreground">
                  Check your inbox and click the verification link to activate
                  your account.
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="w-full shadow-lg border-border">
            <div className="w-full pt-6 px-6 pb-2 border-b border-border/50 bg-muted/20 rounded-t-xl">
              <div className="flex items-center justify-between relative max-w-sm mx-auto">
                <div className="flex flex-col items-center z-10">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold text-sm transition-all shadow-sm ${
                      step >= 1
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground border border-border"
                    }`}
                  >
                    {step > 1 ? <Check className="h-5 w-5" /> : "1"}
                  </div>
                  <span className={`text-xs mt-1.5 font-medium ${step >= 1 ? "text-foreground" : "text-muted-foreground"}`}>
                    Your Account
                  </span>
                </div>

                <div className="flex-1 mx-3 mb-5">
                  <div
                    className={`h-0.5 w-full transition-all ${
                      step > 1 ? "bg-primary" : "bg-border"
                    }`}
                  />
                </div>

                <div className="flex flex-col items-center z-10">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold text-sm transition-all shadow-sm ${
                      step >= 2
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground border border-border"
                    }`}
                  >
                    {step > 2 ? <Check className="h-5 w-5" /> : "2"}
                  </div>
                  <span className={`text-xs mt-1.5 font-medium ${step >= 2 ? "text-foreground" : "text-muted-foreground"}`}>
                    Organization
                  </span>
                </div>
              </div>
            </div>

            {step === 1 && (
              <>
                <CardHeader className="px-6 pt-6 pb-4">
                  <CardTitle className="text-2xl font-bold">Create your account</CardTitle>
                  <CardDescription>
                    Enter your personal information to get started.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 px-6">
                  <div className="space-y-2">
                    <Label htmlFor="username">Username</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="username"
                        name="username"
                        placeholder="johndoe"
                        className="pl-10"
                        value={formData.username}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      This will be your unique identifier for logging in
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Work email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="john.doe@company.com"
                        className="pl-10"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="password"
                        name="password"
                        type="password"
                        placeholder="Create a secure password"
                        className="pl-10"
                        value={formData.password}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Must be at least 8 characters with uppercase, lowercase, and a number
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="confirmPassword"
                        name="confirmPassword"
                        type="password"
                        className="pl-10"
                        placeholder="Confirm your password"
                        value={formData.confirmPassword}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    By creating an account, you agree to our{" "}
                    <Link
                      href="/terms"
                      className="text-primary hover:underline"
                    >
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link
                      href="/privacy"
                      className="text-primary hover:underline"
                    >
                      Privacy Policy
                    </Link>
                    .
                  </div>
                </CardContent>
                <CardFooter className="flex justify-end">
                  <Button onClick={nextStep}>
                    Continue <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardFooter>
              </>
            )}

            {step === 2 && (
              <>
                <CardHeader>
                  <CardTitle>Your Organization</CardTitle>
                  <CardDescription>
                    Tell us about your organization or join an existing one.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <RadioGroup
                    value={formData.orgType}
                    onValueChange={handleOrgTypeChange}
                    className="grid grid-cols-1 md:grid-cols-2 gap-4"
                  >
                    <div
                      className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                        formData.orgType === "new"
                          ? "border-primary bg-primary/5"
                          : "hover:bg-muted"
                      }`}
                    >
                      <RadioGroupItem
                        value="new"
                        id="new-org"
                        className="sr-only"
                      />
                      <Label
                        htmlFor="new-org"
                        className="flex items-start cursor-pointer gap-4"
                      >
                        <div className="flex-shrink-0 mt-1">
                          {formData.orgType === "new" ? (
                            <CircleDot className="h-5 w-5 text-primary" />
                          ) : (
                            <div className="h-5 w-5 rounded-full border-2 border-muted-foreground/30" />
                          )}
                        </div>
                        <div className="space-y-1">
                          <div className="font-medium">
                            Create new organization
                          </div>
                          <div className="text-sm text-muted-foreground">
                            Set up a new organization with you as the admin
                          </div>
                        </div>
                      </Label>
                    </div>
                    <div
                      className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                        formData.orgType === "existing"
                          ? "border-primary bg-primary/5"
                          : "hover:bg-muted"
                      }`}
                    >
                      <RadioGroupItem
                        value="existing"
                        id="existing-org"
                        className="sr-only"
                      />
                      <Label
                        htmlFor="existing-org"
                        className="flex items-start cursor-pointer gap-4"
                      >
                        <div className="flex-shrink-0 mt-1">
                          {formData.orgType === "existing" ? (
                            <CircleDot className="h-5 w-5 text-primary" />
                          ) : (
                            <div className="h-5 w-5 rounded-full border-2 border-muted-foreground/30" />
                          )}
                        </div>
                        <div className="space-y-1">
                          <div className="font-medium">
                            Join existing organization
                          </div>
                          <div className="text-sm text-muted-foreground">
                            Join your team's existing IT Management Suite
                          </div>
                        </div>
                      </Label>
                    </div>
                  </RadioGroup>

                  {formData.orgType === "new" && (
                    <div className="space-y-4 pt-2">
                      <div className="space-y-2">
                        <Label htmlFor="tenantName">Organization name</Label>
                        <div className="relative">
                          <Building2 className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="tenantName"
                            name="tenantName"
                            placeholder="Acme Corporation"
                            className="pl-10"
                            value={formData.tenantName}
                            onChange={handleInputChange}
                            required
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="industry">Industry</Label>
                          <Select
                            value={formData.industry}
                            onValueChange={(value) =>
                              handleSelectChange("industry", value)
                            }
                          >
                            <SelectTrigger id="industry">
                              <SelectValue placeholder="Select industry" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="technology">
                                Technology
                              </SelectItem>
                              <SelectItem value="healthcare">
                                Healthcare
                              </SelectItem>
                              <SelectItem value="education">
                                Education
                              </SelectItem>
                              <SelectItem value="finance">Finance</SelectItem>
                              <SelectItem value="manufacturing">
                                Manufacturing
                              </SelectItem>
                              <SelectItem value="retail">Retail</SelectItem>
                              <SelectItem value="government">
                                Government
                              </SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="orgSize">Organization size</Label>
                          <Select
                            value={formData.orgSize}
                            onValueChange={(value) =>
                              handleSelectChange("orgSize", value)
                            }
                          >
                            <SelectTrigger id="orgSize">
                              <SelectValue placeholder="Select size" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="1-10">
                                1-10 employees
                              </SelectItem>
                              <SelectItem value="11-50">
                                11-50 employees
                              </SelectItem>
                              <SelectItem value="51-200">
                                51-200 employees
                              </SelectItem>
                              <SelectItem value="201-500">
                                201-500 employees
                              </SelectItem>
                              <SelectItem value="501-1000">
                                501-1000 employees
                              </SelectItem>
                              <SelectItem value="1000+">
                                1000+ employees
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                  )}

                  {formData.orgType === "existing" && (
                    <div className="space-y-4 pt-2">
                      <div className="space-y-2">
                        <Label htmlFor="inviteCode">
                          Organization invite code
                        </Label>
                        <div className="relative">
                          <Users className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            value={formData.inviteCode}
                            id="inviteCode"
                            name="inviteCode"
                            placeholder="Enter your organization's invite code"
                            className="pl-10"
                            onChange={handleInputChange}
                          />
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Ask your IT administrator for an invite code to join
                          your organization
                        </p>
                      </div>
                    </div>
                  )}
                </CardContent>
                <CardFooter className="flex justify-between">
                  <Button variant="outline" onClick={prevStep}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back
                  </Button>
                  <Button onClick={nextStep}>
                    {loading ? (
                      <>Creating account...</>
                    ) : (
                      <>
                        Complete Setup
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </CardFooter>
              </>
            )}

            {/* {step === 3 && (
            <>
              <CardHeader>
                <CardTitle>Choose your plan</CardTitle>
                <CardDescription>
                  Select the best plan for your organization's needs.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <RadioGroup value={formData.selectedPlan} onValueChange={handlePlanChange} className="space-y-4">
                  <div className={`border rounded-lg p-4 cursor-pointer transition-colors ${formData.selectedPlan === 'starter' ? 'border-primary bg-primary/5' : 'hover:bg-muted'}`}>
                    <RadioGroupItem value="starter" id="starter-plan" className="sr-only" />
                    <Label htmlFor="starter-plan" className="flex items-center justify-between cursor-pointer">
                      <div className="flex items-center gap-4">
                        <div>
                          {formData.selectedPlan === 'starter' ? (
                            <CircleDot className="h-5 w-5 text-primary" />
                          ) : (
                            <div className="h-5 w-5 rounded-full border-2 border-muted-foreground/30" />
                          )}
                        </div>
                        <div>
                          <div className="font-medium">Starter</div>
                          <div className="text-sm text-muted-foreground">For small businesses</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">$29</div>
                        <div className="text-xs text-muted-foreground">per month</div>
                      </div>
                    </Label>
                    {formData.selectedPlan === 'starter' && (
                      <div className="mt-4 pl-9 grid gap-2 text-sm">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-primary" />
                          <span>Up to 50 assets</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-primary" />
                          <span>IT Asset Manager module</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-primary" />
                          <span>Mobile app access</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-primary" />
                          <span>Email support</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className={`border rounded-lg p-4 cursor-pointer transition-colors ${formData.selectedPlan === 'professional' ? 'border-primary bg-primary/5' : 'hover:bg-muted'}`}>
                    <div className="absolute -mt-6 ml-4 bg-primary text-primary-foreground text-xs rounded-full px-3 py-1">RECOMMENDED</div>
                    <RadioGroupItem value="professional" id="professional-plan" className="sr-only" />
                    <Label htmlFor="professional-plan" className="flex items-center justify-between cursor-pointer">
                      <div className="flex items-center gap-4">
                        <div>
                          {formData.selectedPlan === 'professional' ? (
                            <CircleDot className="h-5 w-5 text-primary" />
                          ) : (
                            <div className="h-5 w-5 rounded-full border-2 border-muted-foreground/30" />
                          )}
                        </div>
                        <div>
                          <div className="font-medium">Professional</div>
                          <div className="text-sm text-muted-foreground">For growing organizations</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">$79</div>
                        <div className="text-xs text-muted-foreground">per month</div>
                      </div>
                    </Label>
                    {formData.selectedPlan === 'professional' && (
                      <div className="mt-4 pl-9 grid gap-2 text-sm">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-primary" />
                          <span>Up to 200 assets</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-primary" />
                          <span>All modules included</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-primary" />
                          <span>Advanced reporting</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-primary" />
                          <span>Priority support</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-primary" />
                          <span>API access</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className={`border rounded-lg p-4 cursor-pointer transition-colors ${formData.selectedPlan === 'enterprise' ? 'border-primary bg-primary/5' : 'hover:bg-muted'}`}>
                    <RadioGroupItem value="enterprise" id="enterprise-plan" className="sr-only" />
                    <Label htmlFor="enterprise-plan" className="flex items-center justify-between cursor-pointer">
                      <div className="flex items-center gap-4">
                        <div>
                          {formData.selectedPlan === 'enterprise' ? (
                            <CircleDot className="h-5 w-5 text-primary" />
                          ) : (
                            <div className="h-5 w-5 rounded-full border-2 border-muted-foreground/30" />
                          )}
                        </div>
                        <div>
                          <div className="font-medium">Enterprise</div>
                          <div className="text-sm text-muted-foreground">For large organizations</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">Custom</div>
                        <div className="text-xs text-muted-foreground">Contact sales</div>
                      </div>
                    </Label>
                    {formData.selectedPlan === 'enterprise' && (
                      <div className="mt-4 pl-9 grid gap-2 text-sm">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-primary" />
                          <span>Unlimited assets</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-primary" />
                          <span>All modules included</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-primary" />
                          <span>Custom integration</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-primary" />
                          <span>Dedicated support</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-primary" />
                          <span>On-premise deployment option</span>
                        </div>
                      </div>
                    )}
                  </div>
                </RadioGroup>

                <div className="text-sm text-muted-foreground bg-muted p-4 rounded-lg">
                  <p className="font-medium">All plans include:</p>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    <div className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-primary" />
                      <span>14-day free trial</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-primary" />
                      <span>No credit card required</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-primary" />
                      <span>Cancel anytime</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-primary" />
                      <span>Data export options</span>
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" onClick={prevStep}>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
                <Button onClick={handleSubmit} disabled={loading}>
                  {loading ? (
                    <>Creating account...</>
                  ) : (
                    <>
                      Complete Setup
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </CardFooter>
            </>
          )} */}
          </Card>
        )}
      </main>

      <footer className="py-6 border-t">
        <div className="container flex flex-col md:flex-row items-center justify-center">
          <p className="text-center text-sm text-muted-foreground md:text-left">
            &copy; {new Date().getFullYear()} IT Management Suite. All rights
            reserved.
          </p>
          {/* <div className="flex gap-4">
            <Link href="/help" className="text-sm text-muted-foreground hover:underline">
              Help
            </Link>
            <Link href="/privacy" className="text-sm text-muted-foreground hover:underline">
              Privacy
            </Link>
            <Link href="/terms" className="text-sm text-muted-foreground hover:underline">
              Terms
            </Link>
          </div> */}
        </div>
      </footer>
    </div>
  );
}
