"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Download, FileText, Laptop, Printer } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { PDFViewer } from "@/components/shared/pdf-generator"

// Mock form data
const getFormData = (id: string) => {
  const forms = {
    "ACC-12345": {
      id: "ACC-12345",
      device: {
        id: 1,
        type: "Laptop",
        brand: "Dell",
        model: "XPS 15",
        serialNumber: "XPS-9560-12345",
        assignDate: "2024-12-15",
      },
      employee: {
        id: 1,
        name: "John Doe",
        email: "john.doe@company.com",
        department: "Engineering",
        position: "Senior Developer",
      },
      status: "Signed",
      signatureDate: "2024-12-15",
      pdfUrl: "https://example.com/forms/ACC-12345.pdf",
    },
    "ACC-23456": {
      id: "ACC-23456",
      device: {
        id: 2,
        type: "Laptop",
        brand: "Apple",
        model: "MacBook Pro",
        serialNumber: "MBP-2022-67890",
        assignDate: "2025-01-10",
      },
      employee: {
        id: 2,
        name: "Jane Smith",
        email: "jane.smith@company.com",
        department: "Design",
        position: "UI/UX Designer",
      },
      status: "Signed",
      signatureDate: "2025-01-10",
      pdfUrl: "https://example.com/forms/ACC-23456.pdf",
    },
    "ACC-34567": {
      id: "ACC-34567",
      device: {
        id: 3,
        type: "Tablet",
        brand: "Apple",
        model: "iPad Pro",
        serialNumber: "IPAD-2024-23456",
        assignDate: "2025-02-20",
      },
      employee: {
        id: 5,
        name: "Robert Johnson",
        email: "robert.johnson@company.com",
        department: "Sales",
        position: "Sales Representative",
      },
      status: "Pending",
      signatureDate: null,
      pdfUrl: null,
    },
  }

  return forms[id as keyof typeof forms] || null
}

export default function FormViewPage({ params }: { params: { id: string } }) {
  const [formData, setFormData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Fetch form data
    const data = getFormData(params.id)
    setFormData(data)
    setLoading(false)
  }, [params.id])

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-10 border-b bg-background">
          <div className="container flex h-16 items-center justify-between py-4">
            <div className="flex items-center gap-2 font-semibold">
              <Laptop className="h-5 w-5" />
              <span>IT Asset Manager</span>
            </div>
          </div>
        </header>
        <main className="flex-1 container py-8">
          <div className="flex justify-center items-center h-full">
            <p>Loading form data...</p>
          </div>
        </main>
      </div>
    )
  }

  if (!formData) {
    return (
      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-10 border-b bg-background">
          <div className="container flex h-16 items-center justify-between py-4">
            <div className="flex items-center gap-2 font-semibold">
              <Laptop className="h-5 w-5" />
              <span>IT Asset Manager</span>
            </div>
          </div>
        </header>
        <main className="flex-1 container py-8">
          <div className="flex justify-center items-center h-full">
            <Card className="w-full max-w-md">
              <CardHeader>
                <CardTitle>Form Not Found</CardTitle>
                <CardDescription>The requested form could not be found.</CardDescription>
              </CardHeader>
              <CardContent>
                <p>The form with ID {params.id} does not exist or has been deleted.</p>
              </CardContent>
              <CardFooter>
                <Button asChild>
                  <Link href="/history">Go to History</Link>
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
      <header className="sticky top-0 z-10 border-b bg-background">
        <div className="container flex h-16 items-center justify-between py-4">
          <div className="flex items-center gap-2 font-semibold">
            <Laptop className="h-5 w-5" />
            <span>IT Asset Manager</span>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/" className="font-medium text-muted-foreground hover:text-primary">
              Dashboard
            </Link>
            <Link href="/devices" className="font-medium text-muted-foreground hover:text-primary">
              Devices
            </Link>
            <Link href="/employees" className="font-medium text-muted-foreground hover:text-primary">
              Employees
            </Link>
            <Link href="/history" className="font-medium text-muted-foreground hover:text-primary">
              History
            </Link>
            <Link href="/reports" className="font-medium text-muted-foreground hover:text-primary">
              Reports
            </Link>
          </nav>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              Settings
            </Button>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <section className="container py-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" asChild>
                <Link href="/history">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to History
                </Link>
              </Button>
            </div>
            <div className="flex items-center gap-2">
              {formData.status === "Signed" && (
                <>
                  <Button variant="outline" asChild>
                    <Link href={formData.pdfUrl} target="_blank">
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
              {formData.status === "Pending" && (
                <Button asChild>
                  <Link href={`/signature/reminder/${formData.id}`}>Send Reminder</Link>
                </Button>
              )}
            </div>
          </div>
          <div className="flex flex-col gap-2 mt-4">
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-bold tracking-tight">Accountability Form</h1>
              <Badge variant={formData.status === "Signed" ? "default" : "outline"}>{formData.status}</Badge>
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
                    <div>{formData.device.type}</div>
                    <div className="font-medium">Brand/Model:</div>
                    <div>
                      {formData.device.brand} {formData.device.model}
                    </div>
                    <div className="font-medium">Serial Number:</div>
                    <div>{formData.device.serialNumber}</div>
                    <div className="font-medium">Assign Date:</div>
                    <div>{formData.device.assignDate}</div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <h3 className="text-sm font-medium text-muted-foreground">Employee Information</h3>
                  <div className="grid grid-cols-2 gap-1 text-sm">
                    <div className="font-medium">Name:</div>
                    <div>{formData.employee.name}</div>
                    <div className="font-medium">Email:</div>
                    <div>{formData.employee.email}</div>
                    <div className="font-medium">Department:</div>
                    <div>{formData.employee.department}</div>
                    <div className="font-medium">Position:</div>
                    <div>{formData.employee.position}</div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <h3 className="text-sm font-medium text-muted-foreground">Signature Status</h3>
                  <div className="grid grid-cols-2 gap-1 text-sm">
                    <div className="font-medium">Status:</div>
                    <div>
                      <Badge variant={formData.status === "Signed" ? "default" : "outline"}>{formData.status}</Badge>
                    </div>
                    {formData.status === "Signed" && (
                      <>
                        <div className="font-medium">Signed Date:</div>
                        <div>{formData.signatureDate}</div>
                      </>
                    )}
                  </div>
                </div>

                {formData.status === "Pending" && (
                  <div className="pt-4">
                    <Button className="w-full" asChild>
                      <Link href={`/signature/reminder/${formData.id}`}>Send Signature Reminder</Link>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Form Preview</CardTitle>
                <CardDescription>
                  {formData.status === "Signed"
                    ? "Signed accountability form"
                    : "Accountability form awaiting signature"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {formData.status === "Signed" && formData.pdfUrl ? (
                  <PDFViewer pdfUrl={formData.pdfUrl} height="600px" />
                ) : (
                  <div className="border rounded-md p-8 text-center bg-muted">
                    <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">Form Awaiting Signature</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      This form has not been signed yet. Once signed, the PDF will be available here.
                    </p>
                    <Button asChild>
                      <Link href={`/signature/reminder/${formData.id}`}>Send Reminder</Link>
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
