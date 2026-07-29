"use server";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileCheck, ShieldAlert, Calendar, UserCheck, FileText, ExternalLink } from "lucide-react";
import { fetchSignature } from "../actions";
import SignatureForm from "../components/SignatureForm";
import { DeviceDetails } from "../components/device-details";
import { EmployeeDetails } from "../components/employee-details";

export default async function SignaturePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  try {
    const signature = await fetchSignature(id);

    if (!signature) {
      throw new Error("Signature not found");
    }

    if (signature.signed) {
      return (
        <div className="container max-w-2xl py-12 px-4 sm:px-6 mx-auto text-slate-900">
          <Card className="border border-slate-200 shadow-xl bg-white rounded-2xl overflow-hidden text-slate-900">
            <div className="h-1.5 w-full bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600" />
            <CardHeader className="text-center sm:p-8 p-6 border-b border-slate-100 bg-white">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-orange-50 text-orange-600 border border-orange-200">
                <FileCheck className="h-6 w-6" />
              </div>
              <CardTitle className="text-2xl font-bold text-slate-900">Form Already Signed</CardTitle>
              <CardDescription className="text-sm text-slate-600">
                This device accountability form was completed and signed on{" "}
                <span className="font-semibold text-slate-900">
                  {new Date(signature.signedAt).toLocaleDateString()}
                </span>
                .
              </CardDescription>
            </CardHeader>
            <CardContent className="sm:p-8 p-6 space-y-6 bg-white">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <DeviceDetails device={signature.employeeDevice?.device} />
                <EmployeeDetails employee={signature.employeeDevice?.employee} />
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3 text-slate-900">
                <div className="flex items-center justify-between text-xs py-1 border-b border-slate-200">
                  <span className="text-slate-500 flex items-center gap-1.5">
                    <UserCheck className="h-3.5 w-3.5 text-orange-500" /> Signed By
                  </span>
                  <span className="font-semibold text-slate-900">{signature.employeeDevice?.employee?.name}</span>
                </div>
                <div className="flex items-center justify-between text-xs py-1 border-b border-slate-200">
                  <span className="text-slate-500 flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-orange-500" /> Date Signed
                  </span>
                  <span className="font-mono text-slate-900">{new Date(signature.signedAt).toLocaleDateString()}</span>
                </div>
                {signature.documentUrl && (
                  <div className="flex items-center justify-between text-xs py-1">
                    <span className="text-slate-500 flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5 text-orange-500" /> Document Link
                    </span>
                    <a
                      href={signature.documentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-orange-600 hover:underline font-medium inline-flex items-center gap-1"
                    >
                      View Signed PDF <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }

    return (
      <SignatureForm
        formId={id}
        employeeDetails={signature.employeeDevice?.employee}
        deviceDetails={signature.employeeDevice?.device}
        employeeDevice={signature.employeeDevice}
      />
    );
  } catch (error) {
    return (
      <div className="container max-w-lg py-16 px-4 mx-auto text-center text-slate-900">
        <Card className="border border-slate-200 shadow-xl bg-white rounded-2xl p-6 sm:p-8">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600 border border-red-200">
            <ShieldAlert className="h-8 w-8" />
          </div>
          <CardTitle className="text-xl font-bold mb-2 text-slate-900">Form Request Not Found</CardTitle>
          <CardDescription className="text-sm mb-6 text-slate-600">
            The device accountability form link is invalid, expired, or has been removed. Please double-check the link or contact your IT Support administrator.
          </CardDescription>
        </Card>
      </div>
    );
  }
}
