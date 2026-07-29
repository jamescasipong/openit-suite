"use client";

import { CheckCircle2, Download, Eye, ArrowLeft, ShieldCheck } from "lucide-react";
import { downloadPDF } from "../utils/pdf-generator";
import Link from "next/link";

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { PDFViewer } from "@/components/shared/pdf-generator";

interface SuccessViewProps {
  deviceDetails: any;
  employeeDetails: any;
  pdfUrl: string | null;
  supabaseUrl: string | null;
  uploadStatus: "idle" | "uploading" | "success" | "error";
}

export function SuccessView({
  deviceDetails,
  employeeDetails,
  pdfUrl,
  supabaseUrl,
  uploadStatus,
}: SuccessViewProps) {
  const [showPreview, setShowPreview] = useState(false);

  const handleDownload = () => {
    if (pdfUrl) {
      const filename = `${deviceDetails?.serialNumber || "device"}_${employeeDetails?.name || "form"}_signed.pdf`;
      downloadPDF(pdfUrl, filename);
    }
  };

  return (
    <div className="container max-w-2xl py-12 px-4 sm:px-6 mx-auto text-slate-900">
      <Card className="border border-slate-200 shadow-xl bg-white rounded-2xl overflow-hidden text-slate-900">
        <div className="h-2 w-full bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600" />

        <CardHeader className="text-center pb-4 pt-8 bg-white">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-orange-50 border border-orange-200 text-orange-600">
            <CheckCircle2 className="h-8 w-8 text-orange-500" />
          </div>
          <CardTitle className="text-2xl font-bold text-slate-900">
            Accountability Form Signed!
          </CardTitle>
          <CardDescription className="text-sm text-slate-600">
            Your digital signature and equipment acknowledgment have been officially recorded.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6 sm:px-8 px-6 bg-white">
          <Alert className="bg-orange-50 text-orange-900 border-orange-200 rounded-xl">
            <ShieldCheck className="h-4 w-4 text-orange-600" />
            <AlertTitle className="font-semibold text-orange-900">
              Signature Recorded & Verified
            </AlertTitle>
            <AlertDescription className="text-xs text-orange-800">
              The IT department has been notified of your completed signature. You can download or view a copy of the signed PDF form below.
            </AlertDescription>
          </Alert>

          {/* Equipment Summary Box */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-sm text-slate-900">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Equipment Summary
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <span className="text-slate-500">Type:</span>
              <span className="font-medium text-slate-900">{deviceDetails?.type}</span>
              <span className="text-slate-500">Brand / Model:</span>
              <span className="font-medium text-slate-900">
                {deviceDetails?.brand} {deviceDetails?.model}
              </span>
              <span className="text-slate-500">Serial Number:</span>
              <span className="font-mono font-medium text-slate-900">{deviceDetails?.serialNumber}</span>
              <span className="text-slate-500">Signee:</span>
              <span className="font-medium text-slate-900">{employeeDetails?.name}</span>
            </div>
          </div>

          {/* PDF Preview container */}
          {showPreview && pdfUrl && (
            <div className="mt-4 border border-slate-300 rounded-xl overflow-hidden shadow-inner bg-slate-100">
              <PDFViewer pdfUrl={pdfUrl} />
            </div>
          )}
        </CardContent>

        <CardFooter className="flex flex-col sm:flex-row gap-3 justify-center sm:px-8 px-6 pb-8 pt-2 bg-white">
          {pdfUrl && (
            <>
              <Button
                variant="outline"
                onClick={() => setShowPreview(!showPreview)}
                className="w-full sm:w-auto rounded-xl border-slate-300 text-slate-700 hover:bg-slate-50"
              >
                <Eye className="mr-2 h-4 w-4" />
                {showPreview ? "Hide PDF Preview" : "View Signed PDF"}
              </Button>

              <Button
                onClick={handleDownload}
                className="w-full sm:w-auto rounded-xl bg-orange-500 hover:bg-orange-600 text-white shadow-md font-semibold"
              >
                <Download className="mr-2 h-4 w-4" />
                Download PDF Copy
              </Button>
            </>
          )}

          <Button variant="ghost" asChild className="w-full sm:w-auto rounded-xl text-slate-600">
            <Link href="/asset-manager">
              <ArrowLeft className="mr-2 h-4 w-4" /> Return to Dashboard
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}