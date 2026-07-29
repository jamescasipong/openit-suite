"use client"
// Check the status of accountability forms
// route: /asset-manager/forms/status
import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Check, FileText, Laptop, Search, X } from "lucide-react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { MainNav } from "@/components/shared/main-nav"
import { UserNav } from "@/components/shared/user-nav"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { toast } from "@/hooks/use-toast"
import { retrieveSignForms } from "../actions"
import useChangeTitle from "@/hooks/changeTitle"
import { generateQRCode } from "@/utils/qrCodeUtil"

export default function FormStatusPage() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState([])
  const [hasSearched, setHasSearched] = useState(false)
  const [forms, setForms] = useState([])
  const [loading, setLoading] = useState(false)
  const [qrCodes, setQrCodes] = useState<Record<string, string>>({})

  useChangeTitle("Form Status Tracker")

  const handleSearch = () => {
    if (!searchQuery.trim()) {
      toast({
        title: "Search Error",
        description: "Please enter a form ID, token, or employee name",
        variant: "destructive",
      })
      return
    }

    const query = searchQuery.toLowerCase().trim()
    const results = forms.filter(
      (form) =>
        form?.id.toLowerCase().includes(query) ||
        form?.employeeDevice?.employee.name.toLowerCase().includes(query) ||
        form?.employeeDevice?.employee.email.toLowerCase().includes(query) ||
        form?.employeeDevice?.device.serialNumber.toLowerCase().includes(query),
    )

    console.log("Search results:", results)

    setSearchResults(results)
    setHasSearched(true)
  }

  useEffect(() => {
    const fetchForms = async () => {
      setLoading(true)
      const response = await retrieveSignForms()
      if (response == null) {
        console.error("Error retrieving forms")
        setLoading(false)
        return;
      }

      setForms(response)
      
      // Generate QR codes for all forms
      const qrCodeMap: Record<string, string> = {}
      for (const form of response) {
        const verificationUrl = `${window.location.origin}/asset-manager/signature/${form.id}`
        qrCodeMap[form.id] = await generateQRCode(verificationUrl)
      }
      setQrCodes(qrCodeMap)
      
      setLoading(false)
    }
    fetchForms()
  }, []);

  const handleSendReminder = (formId: string) => {
    toast({
      title: "Reminder Sent",
      description: `A reminder has been sent to the employee for form ${formId}`,
    })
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

  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">
        <section className="container py-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" asChild>
                <Link href="/asset-manager/forms">
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              </Button>
              <div>
                <h1 className="text-3xl font-bold tracking-tight">Form Status Tracker</h1>
                <p className="text-muted-foreground">Check the status of accountability forms</p>
              </div>
            </div>
          </div>
        </section>
        <section className="container py-4">
          <Card>
            <CardHeader>
              <CardTitle>Search Forms</CardTitle>
              <CardDescription>Search by form ID, token, employee name, email, or device serial number</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Input
                  placeholder="Enter form ID, token, employee name, or device serial"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleSearch()
                    }
                  }}
                />
                <Button onClick={handleSearch}>
                  <Search className="mr-2 h-4 w-4" />
                  Search
                </Button>
              </div>
            </CardContent>
          </Card>

          {hasSearched && (
            <div className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Search Results</CardTitle>
                  <CardDescription>
                    Found {searchResults.length} form{searchResults.length !== 1 ? "s" : ""}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {searchResults.length > 0 ? (
                    <div className="space-y-4">
                      {searchResults.map((form) => (
                        <div key={form.id} className="rounded-md border p-4">
                          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                                <FileText className="h-5 w-5 text-primary" />
                              </div>
                              <div>
                                <h3 className="font-medium">{form.id}</h3>
                                <p className="text-sm text-muted-foreground">Created on {form.createdAt}</p>
                              </div>
                            </div>
                            <Badge
                              variant={
                                form.signed
                                  ? "default"
                                  : !form.signed 
                                    ? "outline"
                                    : "destructive"
                              }
                            >
                              {form.signed ? "Signed" : "Pending"}
                            </Badge>
                          </div>

                          <Separator className="my-4" />

                          <div className="flex flex-col md:flex-row gap-6">
                            <div className="flex-1 grid gap-4 sm:grid-cols-2">
                              <div>
                                <h4 className="text-sm font-medium text-muted-foreground mb-1">Employee</h4>
                                <p className="text-sm">{form.employeeDevice.employee.name}</p>
                                <p className="text-sm text-muted-foreground">
                                  {form.employeeDevice.employee.email} • {form.employeeDevice.employee.department.name}
                                </p>
                              </div>
                              <div>
                                <h4 className="text-sm font-medium text-muted-foreground mb-1">Device</h4>
                                <p className="text-sm">
                                  {form.employeeDevice.device.brand} {form.employeeDevice.device.model}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  {form.employeeDevice.device.type} • {form.employeeDevice.device.serialNumber}
                                </p>
                              </div>
                            
                              <div className="mt-4 sm:col-span-2">
                                <h4 className="text-sm font-medium text-muted-foreground mb-1">Form Token</h4>
                                <div className="flex items-center gap-2">
                                  <code className="rounded bg-muted px-2 py-1 text-xs">{form.id}</code>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => {
                                      navigator.clipboard.writeText(form.id)
                                      toast({
                                        title: "Token Copied",
                                        description: "Form token copied to clipboard",
                                      })
                                    }}
                                  >
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      width="16"
                                      height="16"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      className="lucide lucide-copy"
                                    >
                                      <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                                      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                                    </svg>
                                  </Button>
                                </div>
                              </div>

                              <div className="mt-4 sm:col-span-2 flex flex-wrap gap-2">
                                <Button variant="outline" size="sm" asChild>
                                  <Link href={`/asset-manager/forms/${form.id}`}>View Details</Link>
                                </Button>
                                {form.signed && form.employeeDevice.pdfUrl && (
                                  <Button variant="outline" size="sm" asChild>
                                    <Link href={form.employeeDevice.pdfUrl} target="_blank">
                                      View PDF
                                    </Link>
                                  </Button>
                                )}
                                {!form.signed && (
                                  <Button variant="outline" size="sm" onClick={() => handleSendReminder(form.id)}>
                                    Send Reminder
                                  </Button>
                                )}
                              </div>
                            </div>

                            <div className="flex flex-col items-center gap-2 border-l pl-6">
                              <h4 className="text-sm font-medium text-muted-foreground">Scan to Verify</h4>
                              {qrCodes[form.id] ? (
                                <img 
                                  src={qrCodes[form.id]} 
                                  alt="Verification QR Code" 
                                  className="w-32 h-32 border rounded-md p-2"
                                />
                              ) : (
                                <div className="w-32 h-32 flex items-center justify-center border rounded-md">
                                  <span className="text-xs text-muted-foreground">Loading QR...</span>
                                </div>
                              )}
                              <p className="text-xs text-muted-foreground text-center">
                                Scan this QR code to verify this form
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <X className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <h3 className="text-lg font-medium">No Forms Found</h3>
                      <p className="text-sm text-muted-foreground mt-1 mb-4">
                        No forms match your search criteria. Try a different search term.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          <div className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Forms</CardTitle>
                <CardDescription>Recently created accountability forms</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {forms.slice(0, 3).map((form) => (
                    <div
                      key={form.id}
                      className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-full ${
                            form.signed
                              ? "bg-green-100 text-green-600"
                              : !form.signed
                                ? "bg-yellow-100 text-yellow-600"
                                : "bg-red-100 text-red-600"
                          }`}
                        >
                          {form.signed ? (
                            <Check className="h-4 w-4" />
                          ) : !form.signed ? (
                            <FileText className="h-4 w-4" />
                          ) : (
                            <X className="h-4 w-4" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium">{form.id}</p>
                          <p className="text-sm text-muted-foreground">
                            {form.employeeDevice.employee.name} • {form.employeeDevice.device.brand} {form.employeeDevice.device.model}
                          </p>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/asset-manager/forms/${form.id}`}>View</Link>
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="outline" className="w-full" asChild>
                  <Link href="/asset-manager/forms">View All Forms</Link>
                </Button>
              </CardFooter>
            </Card>
          </div>
        </section>
      </main>
    </div>
  )
}