"use client"
// AddDevicePage.tsx
// route: /asset-manager/devices/add
import { useEffect, useState } from "react"
import Link from "next/link"
import { Save } from "lucide-react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import { createDevices } from "../actions"
import Head from 'next/head';
import { format, parseISO } from "date-fns"
import useChangeTitle from "@/hooks/changeTitle"

interface DeviceFormData {
  type: string
  brand: string
  model: string
  serialNumber: string
  status: string
  purchaseDate: string
  warrantyExpiryDate: string
  processor: string
  ram: string
  storage: string
}

export default function AddDevicePage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [devices, setDevices] = useState<DeviceFormData[]>([
    {
      type: "",
      brand: "",
      model: "",
      serialNumber: "",
      status: "Available",
      purchaseDate: "",
      warrantyExpiryDate: "",
      processor: "",
      ram: "",
      storage: "",
    }
  ])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    index: number
  ) => {
    const { name, value } = e.target
    setDevices(prev => {
      const updatedDevices = [...prev]
      updatedDevices[index] = { ...updatedDevices[index], [name]: value }
      return updatedDevices
    })
  }

  const handleSelectChange = (name: string, value: string, index: number) => {
    setDevices(prev => {
      const updatedDevices = [...prev]
      updatedDevices[index] = { ...updatedDevices[index], [name]: value }
      return updatedDevices
    })
  }

  const formatDateForSubmission = (dateString: string): string => {
    if (!dateString) return ""
    try {
      // Parse the date from input (YYYY-MM-DD format) and convert to ISO string
      const date = new Date(dateString)
      return date.toISOString()
    } catch (error) {
      console.error("Error formatting date:", error)
      return ""
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault()
  setIsSubmitting(true)

  const toastId = toast.loading(`Adding ${devices.length > 1 ? 'devices' : 'device'}...`)

  // Check for duplicate serial numbers
  const serialNumbers = devices.map((device) => device.serialNumber.trim())
  const duplicates = serialNumbers.filter((item, index) => serialNumbers.indexOf(item) !== index)

  if (duplicates.length > 0) {
    toast.dismiss(toastId)
    toast.error(`Duplicate serial number(s) found: ${[...new Set(duplicates)].join(', ')}`)
    setIsSubmitting(false)
    return
  }

  try {
    // Format dates before submission
    const formattedDevices = devices.map(device => ({
      ...device,
      purchaseDate: formatDateForSubmission(device.purchaseDate),
      warrantyExpiryDate: formatDateForSubmission(device.warrantyExpiryDate),
    }))

    const response = await createDevices(formattedDevices)
    toast.dismiss(toastId)

    if (response.error) {
      throw new Error(response.message)
    }

    toast.success(`${devices.length > 1 ? 'Devices added' : 'Device added'} successfully!`)
    router.push("/asset-manager/devices")
  } catch (error: any) {
    toast.dismiss(toastId)
    toast.error(`Failed to add ${devices.length > 1 ? 'devices' : 'device'}. ${error.message}`)
    console.error("Error adding device(s):", error)
  } finally {
    setIsSubmitting(false)
  }
}


  const formatDateForDisplay = (dateString: string): string => {
    if (!dateString) return ""
    try {
      // Format date for display in input field (YYYY-MM-DD)
      return dateString.split('T')[0]
    } catch (error) {
      console.error("Error formatting date for display:", error)
      return ""
    }
  }

  const handleAddDevice = () => {
    setDevices(prev => [
      ...prev,
      {
        type: "",
        brand: "",
        model: "",
        serialNumber: "",
        status: "Available",
        purchaseDate: "",
        warrantyExpiryDate: "",
        processor: "",
        ram: "",
        storage: "",
      }
    ])
  }

  const handleRemoveDevice = (index: number) => {
    if (devices.length === 1) return // Keep at least one form
    setDevices(prev => prev.filter((_, i) => i !== index))
  }



  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">
        <section className="container py-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                Add {devices.length > 1 ? 'Multiple Devices' : 'New Device'}
              </h1>
              <p className="text-muted-foreground">
                {devices.length > 1 
                  ? 'Add multiple devices to your inventory at once'
                  : 'Add a new device to your inventory'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" asChild>
                <Link href="/asset-manager/devices">Cancel</Link>
              </Button>
            </div>
          </div>
        </section>
        <section className="container py-4">
          <Card>
            <form onSubmit={handleSubmit}>
              <CardHeader>
                <CardTitle>Device Information</CardTitle>
                <CardDescription>
                  {devices.length > 1 
                    ? 'Enter the details for each device'
                    : 'Enter the details of the new device'}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {devices.map((device, index) => (
                  <div 
                    key={`device-${index}`}
                    className="grid grid-cols-1 gap-6 p-4 border rounded-lg relative"
                  >
                    {devices.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute top-2 right-2 h-8 w-8 p-0"
                        onClick={() => handleRemoveDevice(index)}
                      >
                        ✕
                      </Button>
                    )}
                    
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor={`type-${index}`}>Device Type</Label>
                        <Select
                          value={device.type}
                          onValueChange={(value) => handleSelectChange("type", value, index)}
                          required
                        >
                          <SelectTrigger id={`type-${index}`}>
                            <SelectValue placeholder="Select device type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Laptop">Laptop</SelectItem>
                            <SelectItem value="Desktop">Desktop</SelectItem>
                            <SelectItem value="Monitor">Monitor</SelectItem>
                            <SelectItem value="Tablet">Tablet</SelectItem>
                            <SelectItem value="Phone">Phone</SelectItem>
                            <SelectItem value="Printer">Printer</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor={`status-${index}`}>Status</Label>
                        <Select
                          value={device.status}
                          onValueChange={(value) => handleSelectChange("status", value, index)}
                          required
                        >
                          <SelectTrigger id={`status-${index}`}>
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Available">Available</SelectItem>
                            <SelectItem value="Maintenance">Maintenance</SelectItem>
                            <SelectItem value="Retired">Retired</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor={`brand-${index}`}>Brand</Label>
                        <Input
                          id={`brand-${index}`}
                          name="brand"
                          value={device.brand}
                          onChange={(e) => handleChange(e, index)}
                          placeholder="e.g., Dell, Apple, HP"
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor={`model-${index}`}>Model</Label>
                        <Input
                          id={`model-${index}`}
                          name="model"
                          value={device.model}
                          onChange={(e) => handleChange(e, index)}
                          placeholder="e.g., XPS 15, MacBook Pro"
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor={`serialNumber-${index}`}>Serial Number</Label>
                        <Input
                          id={`serialNumber-${index}`}
                          name="serialNumber"
                          value={device.serialNumber}
                          onChange={(e) => handleChange(e, index)}
                          placeholder="Enter device serial number"
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor={`purchaseDate-${index}`}>Purchase Date</Label>
                        <Input
                          id={`purchaseDate-${index}`}
                          name="purchaseDate"
                          type="date"
                          value={formatDateForDisplay(device.purchaseDate)}
                          onChange={(e) => handleChange(e, index)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor={`warrantyExpiryDate-${index}`}>Warranty Expiry</Label>
                        <Input
                          id={`warrantyExpiryDate-${index}`}
                          name="warrantyExpiryDate"
                          type="date"
                          value={formatDateForDisplay(device.warrantyExpiryDate)}
                          onChange={(e) => handleChange(e, index)}
                        />
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-medium mb-4">Device Specifications</h3>
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                          <Label htmlFor={`processor-${index}`}>Processor</Label>
                          <Input
                            id={`processor-${index}`}
                            name="processor"
                            value={device.processor}
                            onChange={(e) => handleChange(e, index)}
                            placeholder="e.g., Intel Core i7, Apple M1"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`ram-${index}`}>RAM</Label>
                          <Input
                            id={`ram-${index}`}
                            name="ram"
                            value={device.ram}
                            onChange={(e) => handleChange(e, index)}
                            placeholder="e.g., 16GB DDR4"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`storage-${index}`}>Storage</Label>
                          <Input
                            id={`storage-${index}`}
                            name="storage"
                            value={device.storage}
                            onChange={(e) => handleChange(e, index)}
                            placeholder="e.g., 512GB SSD"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={handleAddDevice}
                >
                  Add Another Device
                </Button>
              </CardContent>
              <CardFooter className="flex justify-end gap-2">
                <Button variant="outline" type="button" asChild>
                  <Link href="/asset-manager/devices">Cancel</Link>
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    "Saving..."
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Save {devices.length > 1 ? 'Devices' : 'Device'}
                    </>
                  )}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </section>
      </main>
    </div>
  )
}