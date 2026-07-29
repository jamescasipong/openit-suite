"use client"

import { Check, Download, Eye, Link, Cloud, AlertTriangle } from "lucide-react"
import { downloadPDF } from "../utils/pdf-generator"

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { useState } from "react"
import { PDFViewer } from "@/components/shared/pdf-generator"

interface SuccessViewProps {
  deviceDetails: any
  employeeDetails: any
  pdfUrl: string | null
  supabaseUrl: string | null
  uploadStatus: 'idle' | 'uploading' | 'success' | 'error'
}

export function SuccessView({ deviceDetails, employeeDetails, pdfUrl, supabaseUrl, uploadStatus }: SuccessViewProps) {
  const [showPreview, setShowPreview] = useState(false)
  
  const handleDownload = () => {
    if (pdfUrl) {
      const filename = `${deviceDetails?.serialNumber + `_` + employeeDetails?.name || 'device'}_form.pdf`
      downloadPDF(pdfUrl, filename)
    }
  }
  
  const handleOpenSupabase = () => {
    if (supabaseUrl) {
      window.open(supabaseUrl, '_blank')
    }
  }
  
  const handleTogglePreview = () => {
    setShowPreview(!showPreview)
  }
  
  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">
        <section className="container py-8 max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <div className="flex items-center space-x-2">
                <Check className="h-6 w-6 text-green-500" />
                <CardTitle>Accountability Form Signed</CardTitle>
              </div>
              <CardDescription>Thank you for signing the device accountability form.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <Alert>
                <AlertTitle>Signature Recorded Successfully</AlertTitle>
                <AlertDescription>
                  Your signature has been recorded and the IT department has been notified.
                  {pdfUrl && (
                    <p className="mt-2">
                      A PDF copy of the signed form has been generated and is available for download.
                    </p>
                  )}
                </AlertDescription>
              </Alert>

              {/* Device Details Summary */}
              <div className="flex flex-col gap-2">
                <p className="text-sm font-medium">Device Details</p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="text-muted-foreground">Type:</div>
                  <div>{deviceDetails?.type}</div>
                  <div className="text-muted-foreground">Brand/Model:</div>
                  <div>
                    {deviceDetails?.brand} {deviceDetails?.model}
                  </div>
                  <div className="text-muted-foreground">Serial Number:</div>
                  <div>{deviceDetails?.serialNumber}</div>
                </div>
              </div>

              {/* Storage Upload Status */}
              {uploadStatus !== 'idle' && (
                <Alert variant={uploadStatus === 'success' ? "default" : uploadStatus === 'error' ? "destructive" : "default"}>
                  <div className="flex items-center gap-2">
                    {uploadStatus === 'success' ? (
                      <Cloud className="h-4 w-4" />
                    ) : uploadStatus === 'error' ? (
                      <AlertTriangle className="h-4 w-4" />
                    ) : (
                      <Cloud className="h-4 w-4" />
                    )}
                    <AlertTitle>
                      {uploadStatus === 'success' 
                        ? 'PDF Stored Successfully' 
                        : uploadStatus === 'error' 
                          ? 'Storage Error' 
                          : 'Uploading...'}
                    </AlertTitle>
                  </div>
                  <AlertDescription>
                    {uploadStatus === 'success' 
                      ? 'The signed form PDF has been securely stored and is available for future reference.' 
                      : uploadStatus === 'error' 
                        ? 'There was an error storing your signed form in our cloud storage. The local copy is still available for download.' 
                        : 'Uploading your signed form to secure storage...'}
                  </AlertDescription>
                </Alert>
              )}

              {/* PDF Preview */}
              {showPreview && pdfUrl && (
                <div className="mt-4 border rounded-lg overflow-hidden">
                  <PDFViewer pdfUrl={pdfUrl} />
                </div>
              )}
            </CardContent>
            
            <CardFooter className="flex flex-wrap gap-2 justify-center">
              {pdfUrl && (
                <>
                  <Button variant="outline" onClick={handleTogglePreview}>
                    <Eye className="mr-2 h-4 w-4" />
                    {showPreview ? "Hide Preview" : "View PDF"}
                  </Button>
                  
                  <Button variant="outline" onClick={handleDownload}>
                    <Download className="mr-2 h-4 w-4" />
                    Download PDF
                  </Button>
                </>
              )}
              
              {supabaseUrl && (
                <Button variant="outline" onClick={handleOpenSupabase}>
                  <Link className="mr-2 h-4 w-4" />
                  Open Stored PDF
                </Button>
              )}
            </CardFooter>
          </Card>
        </section>
      </main>
    </div>
  )
}