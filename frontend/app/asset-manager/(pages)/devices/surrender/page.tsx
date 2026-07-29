"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, Laptop } from "lucide-react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { toast } from "sonner"

// Mock data for assigned devices
const assignedDevices = [
  {
    id: 1,
    type: "Laptop",
    brand: "Dell",
    model: "XPS 15",
    serialNumber: "XPS-9560-12345",
    assignedTo: "John Doe",
    department: "Engineering",
    assignDate: "2024-12-15",
  },
  {
    id: 2,
    type: "Laptop",
    brand: "Apple",
    model: "MacBook Pro",
    serialNumber: "MBP-2022-67890",
    assignedTo: "Jane Smith",
    department: "Design",
    assignDate: "2025-01-10",
  },
  {
    id: 3,
    type: "Monitor",
    brand: "Dell",
    model: "U2720Q",
    serialNumber: "U2720Q-34567",
    assignedTo: "James Wilson",
    department: "Marketing",
    assignDate: "2025-04-03",
  },
  {
    id: 6,
    type: "Tablet",
    brand: "Apple",
    model: "iPad Pro",
    serialNumber: "IPAD-2024-23456",
    assignedTo: "Robert Johnson",
    department: "Sales",
    assignDate: "2025-02-20",
  },
  {
    id: 7,
    type: "Laptop",
    brand: "Dell",
    model: "XPS 13",
    serialNumber: "XPS-9360-78901",
    assignedTo: "Sarah Johnson",
    department: "HR",
    assignDate: "2025-04-08",
  },
]

export default function SurrenderDevicePage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    deviceId: "",
    surrenderReason: "resignation",
    notes: "",
    condition: "good",
    surrenderDate: new Date().toISOString().split("T")[0],
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // In a real application, this would be an API call to record the surrender
      // For now, we'll simulate a successful surrender
      await new Promise((resolve) => setTimeout(resolve, 1000))

      const selectedDevice = assignedDevices.find((device) => device.id.toString() === formData.deviceId)

      toast.success("Device surrender recorded successfully", {
        description: `Device ${selectedDevice?.type} - ${selectedDevice?.serialNumber} surrendered successfully.`,
      })

      // Redirect to the devices list
      router.push("/asset-manager/devices")
    } catch (error) {
      toast.error("Failed to record device surrender", {
        description: "An error occurred while processing the surrender. Please try again.",
      })
    } finally {
      setIsSubmitting(false)
    }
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
                <h1 className="text-3xl font-bold tracking-tight">Record Device Surrender</h1>
                <p className="text-muted-foreground">Record when an employee returns a device to IT inventory</p>
              </div>
            </div>
          </div>
        </section>
        <section className="container py-4">
          <Card>
            <form onSubmit={handleSubmit}>
              <CardHeader>
                <CardTitle>Device Surrender Form</CardTitle>
                <CardDescription>Record the details of a device being returned to inventory</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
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
                      {assignedDevices.map((device) => (
                        <SelectItem key={device.id} value={device.id.toString()}>
                          {device.type} - {device.serialNumber} ({device.assignedTo})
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
                      <div>{assignedDevices.find((device) => device.id.toString() === formData.deviceId)?.type}</div>
                      <div className="text-muted-foreground">Brand/Model:</div>
                      <div>
                        {assignedDevices.find((device) => device.id.toString() === formData.deviceId)?.brand}{" "}
                        {assignedDevices.find((device) => device.id.toString() === formData.deviceId)?.model}
                      </div>
                      <div className="text-muted-foreground">Serial Number:</div>
                      <div>
                        {assignedDevices.find((device) => device.id.toString() === formData.deviceId)?.serialNumber}
                      </div>
                      <div className="text-muted-foreground">Assigned To:</div>
                      <div>
                        {assignedDevices.find((device) => device.id.toString() === formData.deviceId)?.assignedTo}
                      </div>
                      <div className="text-muted-foreground">Department:</div>
                      <div>
                        {assignedDevices.find((device) => device.id.toString() === formData.deviceId)?.department}
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <Label>Surrender Reason</Label>
                  <RadioGroup
                    value={formData.surrenderReason}
                    onValueChange={(value) => handleSelectChange("surrenderReason", value)}
                    className="flex flex-col space-y-1"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="resignation" id="resignation" />
                      <Label htmlFor="resignation">Employee Resignation</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="replacement" id="replacement" />
                      <Label htmlFor="replacement">Device Replacement/Upgrade</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="transfer" id="transfer" />
                      <Label htmlFor="transfer">Department Transfer</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="repair" id="repair" />
                      <Label htmlFor="repair">Repair/Maintenance</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="other" id="other" />
                      <Label htmlFor="other">Other</Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="space-y-2">
                  <Label>Device Condition</Label>
                  <RadioGroup
                    value={formData.condition}
                    onValueChange={(value) => handleSelectChange("condition", value)}
                    className="flex flex-col space-y-1"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="excellent" id="excellent" />
                      <Label htmlFor="excellent">Excellent - Like new</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="good" id="good" />
                      <Label htmlFor="good">Good - Minor wear and tear</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="fair" id="fair" />
                      <Label htmlFor="fair">Fair - Functional with noticeable wear</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="poor" id="poor" />
                      <Label htmlFor="poor">Poor - Damaged but functional</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="damaged" id="damaged" />
                      <Label htmlFor="damaged">Damaged - Requires repair</Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="surrenderDate">Surrender Date</Label>
                  <Input
                    id="surrenderDate"
                    name="surrenderDate"
                    type="date"
                    value={formData.surrenderDate}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Additional Notes</Label>
                  <Textarea
                    id="notes"
                    name="notes"
                    placeholder="Enter any additional information about the device surrender"
                    value={formData.notes}
                    onChange={handleChange}
                    rows={4}
                  />
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" type="button" asChild>
                  <Link href="/asset-manager/devices">Cancel</Link>
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Processing..." : "Record Surrender"}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </section>
      </main>
    </div>
  )
}
