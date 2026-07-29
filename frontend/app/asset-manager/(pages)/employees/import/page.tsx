"use client"

import type React from "react"

import { useState, useRef } from "react"
import Link from "next/link"
import { AlertCircle, ArrowRight, Check, Download, FileSpreadsheet, Laptop, Upload, X } from "lucide-react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { MainNav } from "@/components/shared/main-nav"
import { UserNav } from "@/components/shared/user-nav"
import { toast } from "@/hooks/use-toast"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function ImportEmployeesPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [previewData, setPreviewData] = useState<any[] | null>(null)
  const [errors, setErrors] = useState<string[]>([])
  const [activeTab, setActiveTab] = useState("upload")
  const [isImporting, setIsImporting] = useState(false)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null
    setFile(selectedFile)
    setErrors([])
    setPreviewData(null)

    if (selectedFile) {
      // Check file type
      const fileExt = selectedFile.name.split(".").pop()?.toLowerCase()
      if (fileExt !== "csv" && fileExt !== "xlsx") {
        setErrors(["Invalid file format. Please upload a CSV or XLSX file."])
        setFile(null)
        return
      }

      // Simulate file parsing
      simulateFileParsing(selectedFile)
    }
  }

  const simulateFileParsing = (file: File) => {
    setIsUploading(true)
    setUploadProgress(0)

    // Simulate progress
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          return 100
        }
        return prev + 10
      })
    }, 200)

    // Simulate completion after 2 seconds
    setTimeout(() => {
      clearInterval(interval)
      setUploadProgress(100)
      setIsUploading(false)

      // Generate mock preview data
      const mockData = [
        {
          name: "Alice Johnson",
          email: "alice.johnson@company.com",
          department: "Marketing",
          position: "Marketing Specialist",
          employeeId: "EMP-2025-001",
          joinDate: "2025-05-01",
          status: "Active",
          isValid: true,
          errors: [],
        },
        {
          name: "Bob Smith",
          email: "bob.smith@company.com",
          department: "Engineering",
          position: "Software Engineer",
          employeeId: "EMP-2025-002",
          joinDate: "2025-05-15",
          status: "Active",
          isValid: true,
          errors: [],
        },
        {
          name: "Charlie Brown",
          email: "charlie.brown@company.com",
          department: "Sales",
          position: "Sales Representative",
          employeeId: "EMP-2025-003",
          joinDate: "2025-06-01",
          status: "Active",
          isValid: true,
          errors: [],
        },
        {
          name: "Diana Prince",
          email: "diana.prince",
          department: "HR",
          position: "HR Specialist",
          employeeId: "EMP-2025-004",
          joinDate: "2025-06-15",
          status: "Active",
          isValid: false,
          errors: ["Invalid email format"],
        },
        {
          name: "",
          email: "evan.miller@company.com",
          department: "Finance",
          position: "Financial Analyst",
          employeeId: "EMP-2025-005",
          joinDate: "2025-07-01",
          status: "Active",
          isValid: false,
          errors: ["Name is required"],
        },
      ]

      setPreviewData(mockData)
      setActiveTab("preview")

      // Check for validation errors
      const invalidEntries = mockData.filter((entry) => !entry.isValid)
      if (invalidEntries.length > 0) {
        setErrors([`${invalidEntries.length} records have validation errors. Please fix them before importing.`])
      }
    }, 2000)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile) {
      // Update the file input
      if (fileInputRef.current) {
        const dataTransfer = new DataTransfer()
        dataTransfer.items.add(droppedFile)
        fileInputRef.current.files = dataTransfer.files
      }

      // Trigger the file change handler
      setFile(droppedFile)
      setErrors([])
      setPreviewData(null)

      // Check file type
      const fileExt = droppedFile.name.split(".").pop()?.toLowerCase()
      if (fileExt !== "csv" && fileExt !== "xlsx") {
        setErrors(["Invalid file format. Please upload a CSV or XLSX file."])
        setFile(null)
        return
      }

      // Simulate file parsing
      simulateFileParsing(droppedFile)
    }
  }

  const handleImport = async () => {
    if (!previewData) return

    setIsImporting(true)

    try {
      // Simulate API call to import data
      await new Promise((resolve) => setTimeout(resolve, 2000))

      // Count valid records
      const validRecords = previewData.filter((record) => record.isValid).length

      toast({
        title: "Import Successful",
        description: `${validRecords} employees have been imported successfully.`,
      })

      // Redirect to employees list
      router.push("/asset-manager/employees")
    } catch (error) {
      toast({
        title: "Import Failed",
        description: "There was an error importing the employees. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsImporting(false)
    }
  }

  const downloadTemplate = () => {
    // In a real app, this would download a CSV template
    toast({
      title: "Template Downloaded",
      description: "Employee import template has been downloaded.",
    })
  }

  return (
    <div className="flex min-h-screen flex-col">
      
      <main className="flex-1">
        <section className="container py-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Import Employees</h1>
              <p className="text-muted-foreground">Import multiple employees from a CSV or Excel file.</p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" asChild>
                <Link href="/asset-manager/employees">Cancel</Link>
              </Button>
              <Button variant="outline" onClick={downloadTemplate}>
                <Download className="mr-2 h-4 w-4" />
                Download Template
              </Button>
            </div>
          </div>
        </section>

        <section className="container py-4">
          <Card>
            <CardHeader>
              <CardTitle>Import Employees</CardTitle>
              <CardDescription>
                Upload a CSV or Excel file with employee data. Make sure your file follows the required format.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="upload">Upload File</TabsTrigger>
                  <TabsTrigger value="preview" disabled={!previewData}>
                    Preview Data
                  </TabsTrigger>
                  <TabsTrigger value="import" disabled={!previewData || errors.length > 0}>
                    Import
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="upload" className="mt-4">
                  <div className="space-y-6">
                    <div
                      className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12"
                      onDragOver={handleDragOver}
                      onDrop={handleDrop}
                    >
                      <div className="flex flex-col items-center justify-center text-center">
                        <FileSpreadsheet className="h-10 w-10 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-medium">Upload Employee Data</h3>
                        <p className="text-sm text-muted-foreground mt-1 mb-4">
                          Drag and drop your CSV or Excel file here, or click to browse
                        </p>

                        <Input
                          ref={fileInputRef}
                          type="file"
                          accept=".csv,.xlsx"
                          onChange={handleFileChange}
                          className="hidden"
                          id="file-upload"
                        />
                        <Label htmlFor="file-upload" className="cursor-pointer">
                          <Button type="button" variant="outline">
                            <Upload className="mr-2 h-4 w-4" />
                            Browse Files
                          </Button>
                        </Label>

                        {file && (
                          <div className="mt-4 text-sm">
                            Selected file: <span className="font-medium">{file.name}</span> (
                            {(file.size / 1024).toFixed(2)} KB)
                          </div>
                        )}
                      </div>
                    </div>

                    {isUploading && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span>Uploading...</span>
                          <span>{uploadProgress}%</span>
                        </div>
                        <Progress value={uploadProgress} />
                      </div>
                    )}

                    {errors.length > 0 && (
                      <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Error</AlertTitle>
                        <AlertDescription>
                          <ul className="list-disc pl-5 space-y-1">
                            {errors.map((error, index) => (
                              <li key={index}>{error}</li>
                            ))}
                          </ul>
                        </AlertDescription>
                      </Alert>
                    )}

                    <div className="space-y-2">
                      <h3 className="text-lg font-medium">File Requirements</h3>
                      <ul className="list-disc pl-5 space-y-1 text-sm">
                        <li>File must be in CSV or Excel (XLSX) format</li>
                        <li>The first row must contain column headers</li>
                        <li>Required columns: Name, Email, Department, Position</li>
                        <li>Optional columns: Employee ID, Join Date, Status, Notes</li>
                        <li>Maximum file size: 5MB</li>
                      </ul>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="preview" className="mt-4">
                  {previewData && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-medium">Data Preview</h3>
                        <div className="text-sm text-muted-foreground">
                          {previewData.filter((item) => item.isValid).length} of {previewData.length} records valid
                        </div>
                      </div>

                      <div className="rounded-md border">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Status</TableHead>
                              <TableHead>Name</TableHead>
                              <TableHead>Email</TableHead>
                              <TableHead>Department</TableHead>
                              <TableHead>Position</TableHead>
                              <TableHead>Employee ID</TableHead>
                              <TableHead>Join Date</TableHead>
                              <TableHead>Issues</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {previewData.map((employee, index) => (
                              <TableRow key={index} className={!employee.isValid ? "bg-destructive/10" : ""}>
                                <TableCell>
                                  {employee.isValid ? (
                                    <Check className="h-5 w-5 text-green-500" />
                                  ) : (
                                    <X className="h-5 w-5 text-destructive" />
                                  )}
                                </TableCell>
                                <TableCell>
                                  {employee.name || <span className="text-destructive">Missing</span>}
                                </TableCell>
                                <TableCell>
                                  {employee.email || <span className="text-destructive">Missing</span>}
                                </TableCell>
                                <TableCell>{employee.department}</TableCell>
                                <TableCell>{employee.position}</TableCell>
                                <TableCell>{employee.employeeId}</TableCell>
                                <TableCell>{employee.joinDate}</TableCell>
                                <TableCell>
                                  {employee.errors.length > 0 ? (
                                    <ul className="text-xs text-destructive">
                                      {employee.errors.map((error: string, i: number) => (
                                        <li key={i}>{error}</li>
                                      ))}
                                    </ul>
                                  ) : (
                                    <Badge variant="outline" className="bg-green-50">
                                      Valid
                                    </Badge>
                                  )}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>

                      <div className="flex justify-between">
                        <Button variant="outline" onClick={() => setActiveTab("upload")}>
                          Back to Upload
                        </Button>
                        <Button onClick={() => setActiveTab("import")} disabled={errors.length > 0}>
                          Continue to Import
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="import" className="mt-4">
                  <div className="space-y-6">
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>Confirmation</AlertTitle>
                      <AlertDescription>
                        You are about to import {previewData?.filter((item) => item.isValid).length} employees into the
                        system. This action cannot be undone. Are you sure you want to proceed?
                      </AlertDescription>
                    </Alert>

                    <div className="rounded-md border p-4">
                      <h3 className="text-lg font-medium mb-2">Import Summary</h3>
                      <ul className="space-y-2">
                        <li className="flex justify-between">
                          <span>Total records:</span>
                          <span className="font-medium">{previewData?.length}</span>
                        </li>
                        <li className="flex justify-between">
                          <span>Valid records:</span>
                          <span className="font-medium">{previewData?.filter((item) => item.isValid).length}</span>
                        </li>
                        <li className="flex justify-between">
                          <span>Invalid records:</span>
                          <span className="font-medium">{previewData?.filter((item) => !item.isValid).length}</span>
                        </li>
                      </ul>
                    </div>

                    <div className="flex justify-between">
                      <Button variant="outline" onClick={() => setActiveTab("preview")}>
                        Back to Preview
                      </Button>
                      <Button onClick={handleImport} disabled={isImporting || errors.length > 0}>
                        {isImporting ? "Importing..." : "Confirm Import"}
                      </Button>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  )
}
