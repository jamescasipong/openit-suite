"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Check, FileText, Filter, Plus, Search, X } from "lucide-react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"
import { retrieveSignForms, sendSignatureReminder } from "./actions"
import useChangeTitle from "@/hooks/changeTitle"
import { generateQRCode } from "@/utils/qrCodeUtil"


export default function ViewAllFormsPage() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [forms, setForms] = useState([])
  const [filteredForms, setFilteredForms] = useState([])
  const [loading, setLoading] = useState(false)
  const [qrCodes, setQrCodes] = useState<Record<string, string>>({})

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
      setFilteredForms(response)
      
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

  useChangeTitle("All Accountability Forms")

  useEffect(() => {
    // Apply filters whenever search query or status filter changes
    let results = forms

    // Apply status filter
    if (statusFilter !== "all") {
      const isSigned = statusFilter === "signed"
      results = results.filter(form => form.signed === isSigned)
    }

    // Apply search filter if there's a query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim()
      results = results.filter(
        (form) =>
          form?.id.toLowerCase().includes(query) ||
          form?.employeeDevice?.employee.name.toLowerCase().includes(query) ||
          form?.employeeDevice?.employee.email.toLowerCase().includes(query) ||
          form?.employeeDevice?.device.serialNumber.toLowerCase().includes(query),
      )
    }

    setFilteredForms(results)
  }, [searchQuery, statusFilter, forms])

  const handleSendReminder = async (formId: string) => {
    toast.loading("Sending reminder...")
    const result = await sendSignatureReminder(formId)
    if (result.error) {
      toast.dismiss()
      toast.error(`Failed to send reminder: ${result.message}`)
    } else {
      toast.dismiss()
      toast.success(`A reminder has been sent to the employee for form ${formId}`)
    }
  }

  function copyLink(formId: string) {
    const baseUrl = typeof window !== "undefined" ? window.location.origin : "";
    const link = `${baseUrl}/asset-manager/signature/${formId}`;
    navigator.clipboard.writeText(link)
      .then(() => {
        toast("The signature link has been copied to your clipboard.");
      })
      .catch(err => {
        console.error('Failed to copy link: ', err);
        toast("Failed to copy the link. Please try again.");
      });
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-lg">Loading...</p>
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
                <Link href="/asset-manager">
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              </Button>
              <div>
                <h1 className="text-3xl font-bold tracking-tight">All Accountability Forms</h1>
                <p className="text-muted-foreground">View and manage all device accountability forms</p>
              </div>
            </div>
            <Button asChild>
              <Link href="/asset-manager/devices/assign">
                <Plus className="mr-2 h-4 w-4" />
                New Form
              </Link>
            </Button>
          </div>
        </section>
        
        <section className="container py-4">
          <Card>
            <CardHeader>
              <CardTitle>Forms</CardTitle>
              <CardDescription>View all accountability forms in the system</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
                <div className="flex flex-1 items-center gap-2">
                  <Input
                    placeholder="Search forms..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="max-w-sm"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="signed">Signed</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {filteredForms.length > 0 ? (
                <div className="space-y-4">
                  {filteredForms.map((form) => (
                    <div key={form.id} className="rounded-md border p-4">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`flex h-10 w-10 items-center justify-center rounded-full ${
                            form.signed
                              ? "bg-green-100 text-green-600"
                              : "bg-yellow-100 text-yellow-600"
                          }`}>
                            {form.signed ? (
                              <Check className="h-5 w-5" />
                            ) : (
                              <FileText className="h-5 w-5" />
                            )}
                          </div>
                          <div>
                            <h3 className="font-medium">{form.id}</h3>
                            <p className="text-sm text-muted-foreground">Created on {form.createdAt}</p>
                          </div>
                        </div>
                        <Badge
                          variant={form.signed ? "default" : "outline"}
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
                        
                          <div className="mt-4 sm:col-span-2 flex flex-wrap gap-2">
                            <Button variant="outline" size="sm" asChild>
                              <Link href={`/asset-manager/forms/${form.id}`}>View Details</Link>
                            </Button>
                            {form.signed && form.employeeDevice.pdfUrl && (
                              <Button variant="outline" size="sm" asChild>
                                <Link href={`/asset-manager/forms/pdf/${form.id}`} target="_blank">
                                  View PDF
                                </Link>
                              </Button>
                            )}
                            {!form.signed && (
                              <Button variant="outline" size="sm" onClick={() => handleSendReminder(form.id)}>
                                Send Reminder
                              </Button>
                            )}

                            <Button variant="outline" size="sm" onClick={() => copyLink(form.id)}>
                              Copy Link
                            </Button>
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
                    {searchQuery || statusFilter !== "all" 
                      ? "No forms match your search criteria. Try different filters." 
                      : "No accountability forms have been created yet."}
                  </p>
                  {searchQuery || statusFilter !== "all" ? (
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        setSearchQuery("");
                        setStatusFilter("all");
                      }}
                    >
                      Clear Filters
                    </Button>
                  ) : (
                    <Button asChild>
                      <Link href="/asset-manager/devices/assign">
                        <Plus className="mr-2 h-4 w-4" />
                        Create Form
                      </Link>
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
            {filteredForms.length > 10 && (
              <CardFooter className="flex justify-center border-t pt-6">
                <div className="flex items-center justify-center space-x-2">
                  <Button variant="outline" size="sm" disabled>
                    Previous
                  </Button>
                  <Button variant="outline" size="sm" className="w-8 h-8 p-0">
                    1
                  </Button>
                  <Button variant="outline" size="sm" className="w-8 h-8 p-0">
                    2
                  </Button>
                  <Button variant="outline" size="sm" className="w-8 h-8 p-0">
                    3
                  </Button>
                  <Button variant="outline" size="sm">
                    Next
                  </Button>
                </div>
              </CardFooter>
            )}
          </Card>
        </section>
      </main>
    </div>
  )
}