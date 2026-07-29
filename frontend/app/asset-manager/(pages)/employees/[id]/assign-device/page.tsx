"use client"

import type React from "react"

import { useState, useEffect } from "react"
import Link from "next/link"
import { ArrowLeft, Check, Laptop } from "lucide-react"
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

// Mock employee data
const employeeData = {
  id: 1,
  name: "John Doe",
  email: "john.doe@company.com",
  department: "Engineering",
  position: "Senior Developer",
}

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
]

export default function AssignDeviceToEmployeePage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [employee, setEmployee] = useState<any>(null)
  const [formData, setFormData] = useState({
    deviceId: "",
    assignDate: new Date().toISOString().split("T")[0],
    notes: "",
    sendSignatureRequest: true,
    includeTerms: true,
  })

  useEffect(() => {
    // In a real app, you would fetch the employee data based on the ID
    // For now, we'll simulate an API call with the mock data
    const fetchEmployee = async () => {
      try {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 500))

        // Set employee data from the mock
        setEmployee(employeeData)
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to load employee data. Please try again.",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchEmployee()
  }, [params.id])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSwitchChange = (name: string, checked: boolean) => {
    setFormData((prev) => ({ ...prev, [name]: checked }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // In a real application, this would be an API call to assign the device
      // For now, we'll simulate a successful assignment
      await new Promise((resolve) => setTimeout(resolve, 1000))

      const selectedDevice = availableDevices.find((device) => device.id.toString() === formData.deviceId)

      toast({
        title: "Device Assigned",
        description: `${selectedDevice?.brand} ${selectedDevice?.model} has been assigned to ${employee.name}.`,
      })

      // Redirect to the employee devices page
      router.push(`/asset-manager/employees/${params.id}/devices`)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to assign device. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col">
      
        <main className="flex-1 container py-8">
          <div className="flex items-center justify-center h-full">
            <p>Loading employee data...</p>
          </div>
        </main>
      </div>
    )
  }

  if (!employee) {
    return (
      <div className="flex min-h-screen flex-col">
        
        <main className="flex-1 container py-8">
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <h1 className="text-2xl font-bold">Employee Not Found</h1>
              <p className="text-muted-foreground mt-2">The employee you are looking for does not exist.</p>
              <Button asChild className="mt-4">
                <Link href="/asset-manager/employees">Back to Employees</Link>
              </Button>
            </div>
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
              <Button variant="outline" size="icon" asChild>
                <Link href={`/asset-manager/employees/${params.id}/devices`}>
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              </Button>
              <div>
                <h1 className="text-3xl font-bold tracking-tight">Assign Device</h1>
                <p className="text-muted-foreground">Assign a device to {employee.name}</p>
              </div>
            </div>
          </div>
        </section>
        <section className="container py-4">
          <Card>
            <form onSubmit={handleSubmit}>
              <CardHeader>
                <CardTitle>Device Assignment</CardTitle>
                <CardDescription>
                  Select a device to assign to {employee.name} and configure the assignment details.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="rounded-md border p-4 bg-muted/50">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <Check className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-medium">{employee.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {employee.position} • {employee.department}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="deviceId">Select Device</Label>
                    <Select
                      value={formData.deviceId}
                      onValueChange={(value) => handleSelectChange("deviceId", value)}
                      required
                    >
                      <SelectTrigger id="deviceId">
                        <SelectValue placeholder="Select a device" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableDevices.map((device) => (
                          <SelectItem key={device.id} value={device.id.toString()}>
                            {device.type} - {device.brand} {device.model} ({device.serialNumber})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {formData.deviceId && (
                    <div className="rounded-md border p-4 space-y-2">
                      <h3 className="font-medium">Selected Device Details</h3>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="text-muted-foreground">Type:</div>
                        <div>{availableDevices.find((device) => device.id.toString() === formData.deviceId)?.type}</div>
                        <div className="text-muted-foreground">Brand:</div>
                        <div>
                          {availableDevices.find((device) => device.id.toString() === formData.deviceId)?.brand}
                        </div>
                        <div className="text-muted-foreground">Model:</div>
                        <div>
                          {availableDevices.find((device) => device.id.toString() === formData.deviceId)?.model}
                        </div>
                        <div className="text-muted-foreground">Serial Number:</div>
                        <div>
                          {availableDevices.find((device) => device.id.toString() === formData.deviceId)?.serialNumber}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="assignDate">Assignment Date</Label>
                    <Input
                      id="assignDate"
                      name="assignDate"
                      type="date"
                      value={formData.assignDate}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="notes">Notes</Label>
                    <Textarea
                      id="notes"
                      name="notes"
                      value={formData.notes}
                      onChange={handleChange}
                      placeholder="Enter any additional information about this assignment"
                      rows={3}
                    />
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-medium">Accountability Options</h3>
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="sendSignatureRequest">Send Signature Request</Label>
                        <p className="text-sm text-muted-foreground">
                          Send an email to the employee with a link to sign the accountability form
                        </p>
                      </div>
                      <Switch
                        id="sendSignatureRequest"
                        checked={formData.sendSignatureRequest}
                        onCheckedChange={(checked) => handleSwitchChange("sendSignatureRequest", checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="includeTerms">Include Terms & Conditions</Label>
                        <p className="text-sm text-muted-foreground">
                          Include standard terms and conditions in the accountability form
                        </p>
                      </div>
                      <Switch
                        id="includeTerms"
                        checked={formData.includeTerms}
                        onCheckedChange={(checked) => handleSwitchChange("includeTerms", checked)}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-end gap-2">
                <Button variant="outline" type="button" asChild>
                  <Link href={`/asset-manager/employees/${params.id}/devices`}>Cancel</Link>
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Assigning..." : "Assign Device"}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </section>
      </main>
    </div>
  )
}
