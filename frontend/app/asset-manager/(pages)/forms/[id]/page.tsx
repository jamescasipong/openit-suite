"use client"

import { useEffect, useState, use } from "react"
import Link from "next/link"
import { ArrowLeft, Download, FileText, Laptop, Printer } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { PDFViewer } from "@/components/shared/pdf-generator"
import { MainNav } from "@/components/shared/main-nav"
import { UserNav } from "@/components/shared/user-nav"
import { retrieveSignForm, sendSignatureReminder } from "../actions"
import { format } from "date-fns"
import { retrievePDF } from "@/lib/api"
import { toast } from "sonner"
import { useParams } from "next/navigation"

// Mock form data


export default function FormViewPage() {
  const [formData, setFormData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [sendingReminder, setSendingReminder] = useState(false)
  const {id} = useParams<{ id: string; }>()

  console.log(id)


  useEffect(() => {
    // Fetch form data
    const fetchForm = async () => {
        setLoading(true)
        const response = await retrieveSignForm(id)
        console.log(response)

        if (response) {
          // Only try to retrieve PDF if there's a PDF URL and the form is signed
          if (response.employeeDevice.pdfUrl && response.signedAt) {
            const pdfUrl = await retrievePDF(response.employeeDevice.pdfUrl)
            if (pdfUrl.error) {
              console.error("Error retrieving PDF:", pdfUrl.error)
              toast.error("Failed to retrieve PDF", {
                description: pdfUrl.error
              })
              response.employeeDevice.pdfUrl = null
            }
            response.employeeDevice.pdfUrl = pdfUrl?.url
          }

          setFormData(response)
        } else {
          setFormData(null)
        }
        setLoading(false)
    }
    fetchForm()
  }, [id])




  const handleSendReminder = async () => {
    setSendingReminder(true)
    
    try {
      const result = await sendSignatureReminder(id)

      if (result.error) {
        toast.error("Failed to send reminder", {
          description: result.message
        })
      } else {
        toast.success("Reminder sent successfully", {
          description: "The employee will receive an email with the signature link."
        })
      }
    } catch (error) {
      console.error("Error sending reminder:", error)
      toast.error("Failed to send reminder", {
        description: "An unexpected error occurred."
      })
    } finally {
      setSendingReminder(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="flex flex-col items-center gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-primary border-solid"></div>
        <span className="text-muted-foreground text-lg">
          Loading...
        </span>
      </div>
    </div>
    )
  }

  if (!formData) {
    return (
      <div className="flex min-h-screen flex-col">
        
        <main className="flex-1 container py-8">
          <div className="flex justify-center items-center h-full">
            <Card className="w-full max-w-md">
              <CardHeader>
                <CardTitle>Form Not Found</CardTitle>
                <CardDescription>The requested form could not be found.</CardDescription>
              </CardHeader>
              <CardContent>
                <p>The form with ID {id} does not exist or has been deleted.</p>
              </CardContent>
              <CardFooter>
                <Button asChild>
                  <Link href="/asset-manager/history">Go to History</Link>
                </Button>
              </CardFooter>
            </Card>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col">
      
      <main className="flex-1">
        <section className="container py-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" asChild>
                <Link href="/asset-manager/history">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to History
                </Link>
              </Button>
            </div>
            <div className="flex items-center gap-2">
              {formData.signedAt && (
                <>
                  <Button variant="outline" asChild>
                    <Link href={formData.employeeDevice.pdfUrl} target="_blank">
                      <Download className="mr-2 h-4 w-4" />
                      Download PDF
                    </Link>
                  </Button>
                  <Button>
                    <Printer className="mr-2 h-4 w-4" />
                    Print Form
                  </Button>
                </>
              )}
              {!formData.signedAt && (
                <Button 
                  onClick={handleSendReminder}
                  disabled={sendingReminder}
                >
                  {sendingReminder ? "Sending..." : "Send Reminder"}
                </Button>
              )}
            </div>
          </div>
          <div className="flex flex-col gap-2 mt-4">
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-bold tracking-tight">Accountability Form</h1>
              <Badge variant={formData.signedAt ? "default" : "outline"}>{formData.signedAt ? "Signed" : "Pending"}</Badge>
            </div>
            <p className="text-muted-foreground">Form ID: {formData.id}</p>
          </div>
        </section>

        <section className="container py-4">
          <div className="grid gap-6 md:grid-cols-3">
            <Card className="md:col-span-1">
              <CardHeader>
                <CardTitle>Form Details</CardTitle>
                <CardDescription>Information about this accountability form</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <h3 className="text-sm font-medium text-muted-foreground">Device Information</h3>
                  <div className="grid grid-cols-2 gap-1 text-sm">
                    <div className="font-medium">Type:</div>
                    <div>{formData.employeeDevice.device.type}</div>
                    <div className="font-medium">Brand/Model:</div>
                    <div>
                      {formData.employeeDevice.device.brand} {formData.employeeDevice.device.model}
                    </div>
                    <div className="font-medium">Serial Number:</div>
                    <div>{formData.employeeDevice.device.serialNumber}</div>
                    <div className="font-medium">Assign Date:</div>
                    <div>{formData.employeeDevice.device.assignDate}</div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <h3 className="text-sm font-medium text-muted-foreground">Employee Information</h3>
                  <div className="grid grid-cols-2 gap-1 text-sm">
                    <div className="font-medium">Name:</div>
                    <div>{formData.employeeDevice.employee.name}</div>
                    <div className="font-medium">Email:</div>
                    <div>{formData.employeeDevice.employee.email}</div>
                    <div className="font-medium">Department:</div>
                    <div>{formData.employeeDevice.employee.department.name}</div>
                    <div className="font-medium">Position:</div>
                    <div>{formData.employeeDevice.employee.position}</div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <h3 className="text-sm font-medium text-muted-foreground">Signature Status</h3>
                  <div className="grid grid-cols-2 gap-1 text-sm">
                    <div className="font-medium">Status:</div>
                    <div>
                      <Badge variant={formData.signedAt ? "default" : "outline"}>{formData.signedAt ? "Signed" : "Pending"}</Badge>
                    </div>
                    {formData.signedAt && (
                      <>
                        <div className="font-medium">Signed Date:</div>
                        <div>{formData.signedAt ? format(new Date(formData.signedAt), "MMM d yyyy") : "-"}</div>
                      </>
                    )}
                  </div>
                </div>

                {!formData.signedAt && (
                  <div className="pt-4">
                    <Button 
                      className="w-full" 
                      onClick={handleSendReminder}
                      disabled={sendingReminder}
                    >
                      {sendingReminder ? "Sending..." : "Send Signature Reminder"}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Form Preview</CardTitle>
                <CardDescription>
                  {formData.signedAt
                    ? "Signed accountability form"
                    : "Accountability form awaiting signature"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {formData.signedAt && formData.employeeDevice.pdfUrl ? (
                  <PDFViewer pdfUrl={formData.employeeDevice.pdfUrl} height="600px" />
                ) : (
                  <div className="border rounded-md p-8 text-center bg-muted">
                    <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">Form Awaiting Signature</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      This form has not been signed yet. Once signed, the PDF will be available here.
                    </p>
                    <Button 
                      onClick={handleSendReminder}
                      disabled={sendingReminder}
                    >
                      {sendingReminder ? "Sending..." : "Send Reminder"}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </section>
      </main>
    </div>
  )
}
