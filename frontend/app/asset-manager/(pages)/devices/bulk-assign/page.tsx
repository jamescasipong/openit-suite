"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, Check, Laptop, Plus, Trash } from "lucide-react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { MainNav } from "@/components/shared/main-nav"
import { UserNav } from "@/components/shared/user-nav"
import { toast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"

// Mock employees data
const employeesData = [
  {
    id: 1,
    name: "John Doe",
    email: "john.doe@company.com",
    department: "Engineering",
    position: "Senior Developer",
  },
  {
    id: 2,
    name: "Jane Smith",
    email: "jane.smith@company.com",
    department: "Design",
    position: "UI/UX Designer",
  },
  {
    id: 3,
    name: "Michael Johnson",
    email: "michael.johnson@company.com",
    department: "Sales",
    position: "Sales Manager",
  },
  {
    id: 4,
    name: "Emily Davis",
    email: "emily.davis@company.com",
    department: "HR",
    position: "HR Specialist",
  },
  {
    id: 5,
    name: "Robert Wilson",
    email: "robert.wilson@company.com",
    department: "Marketing",
    position: "Marketing Coordinator",
  },
]

// Mock available devices
const availableDevices = [
  {
    id: 5,
    type: "Laptop",
    brand: "HP",
    model: "EliteBook",
    serialNumber: "EB-2023-45678",
    status: "Available",
  },
  {
    id: 6,
    type: "Monitor",
    brand: "Dell",
    model: "P2419H",
    serialNumber: "P2419H-12345",
    status: "Available",
  },
  {
    id: 7,
    type: "Tablet",
    brand: "Apple",
    model: "iPad Pro",
    serialNumber: "IPAD-2024-56789",
    status: "Available",
  },
  {
    id: 8,
    type: "Laptop",
    brand: "Dell",
    model: "Latitude 5420",
    serialNumber: "LAT-5420-98765",
    status: "Available",
  },
  {
    id: 9,
    type: "Laptop",
    brand: "Lenovo",
    model: "ThinkPad T14",
    serialNumber: "TP-T14-54321",
    status: "Available",
  },
]

export default function BulkAssignDevicesPage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [assignments, setAssignments] = useState<
    Array<{
      employeeId: string
      deviceId: string
      notes: string
    }>
  >([{ employeeId: "", deviceId: "", notes: "" }])

  const [formSettings, setFormSettings] = useState({
    assignDate: new Date().toISOString().split("T")[0],
    sendSignatureRequest: true,
    includeTerms: true,
    bulkEmail: true,
  })

  const addAssignment = () => {
    setAssignments([...assignments, { employeeId: "", deviceId: "", notes: "" }])
  }

  const removeAssignment = (index: number) => {
    const newAssignments = [...assignments]
    newAssignments.splice(index, 1)
    setAssignments(newAssignments)
  }

  const updateAssignment = (index: number, field: string, value: string) => {
    const newAssignments = [...assignments]
    newAssignments[index] = { ...newAssignments[index], [field]: value }
    setAssignments(newAssignments)
  }

  const handleSettingsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormSettings((prev) => ({ ...prev, [name]: value }))
  }

  const handleSwitchChange = (name: string, checked: boolean) => {
    setFormSettings((prev) => ({ ...prev, [name]: checked }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // In a real application, this would be an API call to assign the devices
      // For now, we'll simulate a successful assignment
      await new Promise((resolve) => setTimeout(resolve, 1500))

      // Count valid assignments (both employee and device selected)
      const validAssignments = assignments.filter((a) => a.employeeId && a.deviceId)

      if (validAssignments.length === 0) {
        throw new Error("No valid assignments to process")
      }

      toast({
        title: "Devices Assigned Successfully",
        description: `${validAssignments.length} device(s) have been assigned and accountability forms have been sent.`,
      })

      // Redirect to the devices page
      router.push("/asset-manager/devices")
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to assign devices. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  // Filter out already selected devices to prevent duplicates
  const getAvailableDevicesForIndex = (currentIndex: number) => {
    const selectedDeviceIds = assignments
      .filter((_, idx) => idx !== currentIndex)
      .map((a) => a.deviceId)
      .filter(Boolean)

    return availableDevices.filter((device) => !selectedDeviceIds.includes(device.id.toString()))
  }

  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">
        <section className="container py-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" asChild>
                <Link href="/asset-manager/devices">
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              </Button>
              <div>
                <h1 className="text-3xl font-bold tracking-tight">Bulk Device Assignment</h1>
                <p className="text-muted-foreground">Assign multiple devices to employees at once</p>
              </div>
            </div>
          </div>
        </section>
        <section className="container py-4">
          <form onSubmit={handleSubmit}>
            <div className="grid gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Assignment Settings</CardTitle>
                  <CardDescription>Configure settings for all assignments</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="assignDate">Assignment Date</Label>
                      <Input
                        id="assignDate"
                        name="assignDate"
                        type="date"
                        value={formSettings.assignDate}
                        onChange={handleSettingsChange}
                        required
                      />
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label htmlFor="sendSignatureRequest">Send Signature Requests</Label>
                          <p className="text-sm text-muted-foreground">
                            Send emails to employees with links to sign accountability forms
                          </p>
                        </div>
                        <Switch
                          id="sendSignatureRequest"
                          checked={formSettings.sendSignatureRequest}
                          onCheckedChange={(checked) => handleSwitchChange("sendSignatureRequest", checked)}
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label htmlFor="includeTerms">Include Terms & Conditions</Label>
                          <p className="text-sm text-muted-foreground">
                            Include standard terms and conditions in all forms
                          </p>
                        </div>
                        <Switch
                          id="includeTerms"
                          checked={formSettings.includeTerms}
                          onCheckedChange={(checked) => handleSwitchChange("includeTerms", checked)}
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label htmlFor="bulkEmail">Send Bulk Email</Label>
                          <p className="text-sm text-muted-foreground">
                            Send a single email with all assignments to each employee
                          </p>
                        </div>
                        <Switch
                          id="bulkEmail"
                          checked={formSettings.bulkEmail}
                          onCheckedChange={(checked) => handleSwitchChange("bulkEmail", checked)}
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Device Assignments</CardTitle>
                    <CardDescription>Assign devices to employees</CardDescription>
                  </div>
                  <Badge variant="outline">{assignments.length} Assignment(s)</Badge>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {assignments.map((assignment, index) => (
                      <div key={index} className="rounded-md border p-4">
                        <div className="flex justify-between items-start mb-4">
                          <h3 className="font-medium">Assignment #{index + 1}</h3>
                          {assignments.length > 1 && (
                            <Button variant="ghost" size="icon" type="button" onClick={() => removeAssignment(index)}>
                              <Trash className="h-4 w-4" />
                            </Button>
                          )}
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <div className="space-y-2">
                            <Label htmlFor={`employee-${index}`}>Employee</Label>
                            <Select
                              value={assignment.employeeId}
                              onValueChange={(value) => updateAssignment(index, "employeeId", value)}
                              required
                            >
                              <SelectTrigger id={`employee-${index}`}>
                                <SelectValue placeholder="Select an employee" />
                              </SelectTrigger>
                              <SelectContent>
                                {employeesData.map((employee) => (
                                  <SelectItem key={employee.id} value={employee.id.toString()}>
                                    {employee.name} - {employee.department}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor={`device-${index}`}>Device</Label>
                            <Select
                              value={assignment.deviceId}
                              onValueChange={(value) => updateAssignment(index, "deviceId", value)}
                              required
                            >
                              <SelectTrigger id={`device-${index}`}>
                                <SelectValue placeholder="Select a device" />
                              </SelectTrigger>
                              <SelectContent>
                                {getAvailableDevicesForIndex(index).map((device) => (
                                  <SelectItem key={device.id} value={device.id.toString()}>
                                    {device.type} - {device.brand} {device.model} ({device.serialNumber})
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-2 sm:col-span-2">
                            <Label htmlFor={`notes-${index}`}>Notes</Label>
                            <Textarea
                              id={`notes-${index}`}
                              value={assignment.notes}
                              onChange={(e) => updateAssignment(index, "notes", e.target.value)}
                              placeholder="Enter any additional notes for this assignment"
                              rows={2}
                            />
                          </div>
                        </div>

                        {assignment.employeeId && assignment.deviceId && (
                          <div className="mt-4 rounded-md bg-muted/50 p-3">
                            <div className="flex items-center gap-2">
                              <Check className="h-4 w-4 text-primary" />
                              <p className="text-sm">
                                {employeesData.find((e) => e.id.toString() === assignment.employeeId)?.name} will be
                                assigned a{" "}
                                {availableDevices.find((d) => d.id.toString() === assignment.deviceId)?.brand}{" "}
                                {availableDevices.find((d) => d.id.toString() === assignment.deviceId)?.model}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}

                    <Button type="button" variant="outline" className="w-full" onClick={addAssignment}>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Another Assignment
                    </Button>
                  </div>
                </CardContent>
                <CardFooter className="flex justify-end gap-2">
                  <Button variant="outline" type="button" asChild>
                    <Link href="/asset-manager/devices">Cancel</Link>
                  </Button>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Processing..." : "Assign Devices"}
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </form>
        </section>
      </main>
    </div>
  )
}
