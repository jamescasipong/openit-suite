"use client"

import { use, useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { Laptop } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { SignatureCanvas } from "./signature-canvas"
import { DeviceDetails } from "./device-details"
import { EmployeeDetails } from "./employee-details"
import { SuccessView } from "./success-view"
import { getDeviceDetails, getEmployeeDetails, termsAndConditions } from "../utils/data"
import { signForm } from "../actions"
import { getAdminSignatures, getMySignature } from "@/app/settings/action"
import { set } from "date-fns"
import { toast } from "sonner"

interface SignaturePageProps {
    employeeDetails: any;
    deviceDetails: any;
    formId: string;
    employeeDevice: any;
}

export default function SignatureForm({ formId, employeeDetails, deviceDetails, employeeDevice }: SignaturePageProps) {
  // Use React.use() to unwrap the params Promise
  
  const searchParams = useSearchParams()
  const deviceId = searchParams.get("device") || ""
  const employeeId = searchParams.get("employee") || ""
  const [name, setName] = useState(employeeDetails.name || "")
  const [date, setDate] = useState(new Date().toISOString().split("T")[0])
  const [signature, setSignature] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [pdfUrl, setPdfUrl] = useState<string | null>(null)
  const [supabaseUrl, setSupabaseUrl] = useState<string | null>(null)
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle')
  const [formError, setFormError] = useState<string | null>(null)

  const handleSignatureChange = (newSignature: string | null) => {
    setSignature(newSignature)
  }

  const getAdminSignature = async () => {

    console.log("Fetching admin signature for:", employeeDevice.assignedBy)
    try {
      const response = await getAdminSignatures(employeeDevice.assignedBy)

      return response
    }
    catch (error) {
      console.error("Error fetching signature:", error)
      setFormError(error instanceof Error ? `${error.message} : Please contact IT Support` : "An unknown error occurred.")
      return null
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!signature) {
      alert("Please provide your signature")
      return
    }
    
    setIsGeneratingPdf(true)
    setUploadStatus('uploading')
    
    try {
      // Get admin signature
      const mySignature = await getAdminSignature() as any
      console.log("Admin Signature:", mySignature)

      if (mySignature === null && formError) {
        toast.error(formError)
        setIsGeneratingPdf(false)
        setUploadStatus('error')
        setTimeout(() => setFormError(null), 5000) // Clear error after 5 seconds
        return
      }

      // Sign the form with all necessary data for PDF generation
      const { error, message, data } = await signForm(formId, {
        formId,
        date,
        deviceDetails,
        employeeDetails,
        name,
        signature,
        adminSignature: mySignature.signatureUrl,
        termsAndConditions
      });

      if (error) {
        toast.error('No admin signature found. Please contact the IT Support.');
        setUploadStatus('error');
        return;
      }

      if (data.pdfUrl) {
        setPdfUrl(data.pdfUrl)
        setSupabaseUrl(data.pdfUrl)
        setUploadStatus('success')
        console.log('PDF generated and uploaded successfully to:', data.pdfUrl)

        setSubmitted(true)
      } else {
        throw new Error('No PDF URL returned from server')
      }
      
    } catch (error) {
      console.error("Error during form submission:", error)
      setUploadStatus('error')
      alert("An error occurred while generating the PDF. Please try again.")
    } finally {
      setIsGeneratingPdf(false)
    }
  }

  if (submitted) {
    return (
      <SuccessView 
        deviceDetails={deviceDetails} 
        employeeDetails={employeeDetails}
        pdfUrl={supabaseUrl} 
        supabaseUrl={supabaseUrl}
        uploadStatus={uploadStatus}
      />
    )
  }

  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">
        <section className="container py-8">
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-bold tracking-tight">Device Accountability Form</h1>
            <p className="text-muted-foreground">
              Please review the device details and sign the accountability form below.
            </p>
          </div>
        </section>
        <section className="container py-4 max-w-2xl">
          <Card>
            <form onSubmit={handleSubmit}>
              <CardHeader>
                <CardTitle>Device Assignment Acknowledgment</CardTitle>
                <CardDescription>
                  By signing this form, you acknowledge receipt of the device and agree to the terms and conditions.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Two-column layout for device and employee details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <DeviceDetails device={deviceDetails} />
                  <EmployeeDetails employee={employeeDetails} />
                </div>

                <div className="space-y-2">
                  <h3 className="font-medium">Terms and Conditions</h3>
                  <div className="rounded-md border p-4 max-h-48 overflow-y-auto">
                    <pre className="text-sm whitespace-pre-wrap">{termsAndConditions}</pre>
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name</Label>
                      <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="date">Date</Label>
                      <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signature">Signature</Label>
                    <SignatureCanvas onSignatureChange={handleSignatureChange} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Button type="submit" disabled={!signature || isGeneratingPdf}>
                    {isGeneratingPdf ? "Generating PDF..." : "Sign and Submit"}
                  </Button>
                </div>
              </CardContent>
            </form>
          </Card>
        </section>
      </main>
    </div>
  )
}