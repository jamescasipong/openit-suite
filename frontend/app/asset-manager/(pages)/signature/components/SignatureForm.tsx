"use client";

import React, { useState } from "react";
import { useSearchParams } from "next/navigation";
import { ShieldCheck, FileCheck, Calendar, UserCheck, Loader2, ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { SignatureCanvas } from "./signature-canvas";
import { DeviceDetails } from "./device-details";
import { EmployeeDetails } from "./employee-details";
import { SuccessView } from "./success-view";
import { termsAndConditions } from "../utils/data";
import { signForm } from "../actions";
import { getAdminSignatures } from "@/app/settings/action";
import { toast } from "sonner";

interface SignaturePageProps {
  employeeDetails: any;
  deviceDetails: any;
  formId: string;
  employeeDevice: any;
}

export default function SignatureForm({
  formId,
  employeeDetails,
  deviceDetails,
  employeeDevice,
}: SignaturePageProps) {
  const searchParams = useSearchParams();
  const [name, setName] = useState(employeeDetails?.name || "");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [signature, setSignature] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [supabaseUrl, setSupabaseUrl] = useState<string | null>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "success" | "error">("idle");

  const handleSignatureChange = (newSignature: string | null) => {
    setSignature(newSignature);
  };

  const getAdminSignature = async () => {
    try {
      if (!employeeDevice?.assignedBy) return null;
      const response = await getAdminSignatures(employeeDevice.assignedBy);
      return response;
    } catch (error) {
      console.warn("Could not fetch admin signature:", error);
      return null;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!signature) {
      toast.error("Signature required", {
        description: "Please draw your signature before submitting the form.",
      });
      return;
    }

    setIsGeneratingPdf(true);
    setUploadStatus("uploading");

    try {
      const adminSigObj = (await getAdminSignature()) as any;
      const adminSignatureUrl = adminSigObj?.signatureUrl || null;

      const { error, message, data } = await signForm(formId, {
        formId,
        date,
        deviceDetails,
        employeeDetails,
        name,
        signature,
        adminSignature: adminSignatureUrl,
        termsAndConditions,
      });

      if (error) {
        toast.error("Submission failed", {
          description: message || "Failed to process form signature. Please try again.",
        });
        setUploadStatus("error");
        setIsGeneratingPdf(false);
        return;
      }

      if (data?.pdfUrl) {
        setSupabaseUrl(data.pdfUrl);
        setUploadStatus("success");
        setSubmitted(true);
        toast.success("Form signed successfully", {
          description: "Your accountability form signature has been confirmed.",
        });
      } else {
        setSubmitted(true);
      }
    } catch (error) {
      console.error("Error during form submission:", error);
      setUploadStatus("error");
      toast.error("Submission error", {
        description: "An unexpected error occurred while completing the form.",
      });
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  if (submitted) {
    return (
      <SuccessView
        deviceDetails={deviceDetails}
        employeeDetails={employeeDetails}
        pdfUrl={supabaseUrl}
        supabaseUrl={supabaseUrl}
        uploadStatus={uploadStatus}
      />
    );
  }

  return (
    <div className="container max-w-3xl py-8 px-4 sm:px-6 mx-auto text-slate-900">
      {/* Banner / Title Header */}
      <div className="mb-6 space-y-2 text-center sm:text-left">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-orange-50 text-orange-700 border border-orange-200 mb-2">
          <ShieldCheck className="h-3.5 w-3.5" /> Official IT Asset Record
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Device Accountability Form
        </h1>
        <p className="text-slate-600 text-sm sm:text-base">
          Please review the assigned device details below and complete your digital acknowledgment signature.
        </p>
      </div>

      {/* Main Form Card - Orange & White Brand Theme */}
      <Card className="border border-slate-200 shadow-xl bg-white rounded-2xl overflow-hidden text-slate-900">
        <div className="h-1.5 w-full bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600" />

        <form onSubmit={handleSubmit}>
          <CardHeader className="space-y-1 sm:p-8 p-6 border-b border-slate-100 bg-white">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl font-bold flex items-center gap-2 text-slate-900">
                <FileCheck className="h-5 w-5 text-orange-500" /> Assignment Acknowledgment
              </CardTitle>
              <span className="text-xs font-mono text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
                Ref: {formId?.slice(0, 8)}
              </span>
            </div>
            <CardDescription className="text-sm text-slate-600">
              By submitting this form, you acknowledge receipt of the specified IT equipment in good condition.
            </CardDescription>
          </CardHeader>

          <CardContent className="sm:p-8 p-6 space-y-8 bg-white">
            {/* Equipment & Signee Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <DeviceDetails device={deviceDetails} />
              <EmployeeDetails employee={employeeDetails} />
            </div>

            {/* Terms and Conditions Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-xs tracking-wider uppercase text-slate-500">
                  Terms & Conditions
                </h3>
                <span className="text-[11px] text-orange-700 font-semibold bg-orange-50 px-2 py-0.5 rounded border border-orange-200">
                  Read & Agreed
                </span>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 max-h-48 overflow-y-auto text-xs text-slate-700 leading-relaxed font-mono whitespace-pre-wrap select-text">
                {termsAndConditions}
              </div>
            </div>

            <Separator className="bg-slate-200" />

            {/* Signee Inputs & Canvas Section */}
            <div className="space-y-6">
              <h3 className="font-semibold text-xs tracking-wider uppercase text-slate-500">
                Digital Signature Confirmation
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <UserCheck className="h-3.5 w-3.5 text-slate-500" /> Full Name
                  </Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="Enter your full name"
                    className="rounded-lg bg-white border-slate-300 text-slate-900 focus:border-orange-500 focus:ring-orange-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date" className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-slate-500" /> Date of Signing
                  </Label>
                  <Input
                    id="date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="rounded-lg bg-white border-slate-300 text-slate-900 focus:border-orange-500 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-semibold text-slate-700">Sign Below</Label>
                <SignatureCanvas onSignatureChange={handleSignatureChange} />
              </div>
            </div>

            {/* Submit Action Button */}
            <div className="pt-2">
              <Button
                type="submit"
                disabled={!signature || isGeneratingPdf}
                className="w-full h-12 rounded-xl text-base font-semibold bg-orange-500 hover:bg-orange-600 text-white shadow-lg shadow-orange-500/25 transition-all hover:scale-[1.01]"
              >
                {isGeneratingPdf ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Generating Official PDF...
                  </>
                ) : (
                  <>
                    Sign and Submit Accountability Form <ArrowRight className="ml-2 h-5 w-5" />
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </form>
      </Card>
    </div>
  );
}