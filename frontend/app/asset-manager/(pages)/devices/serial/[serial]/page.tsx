"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { ArrowLeft, Laptop, User, FileText } from "lucide-react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { MainNav } from "@/components/shared/main-nav"
import { UserNav } from "@/components/shared/user-nav"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

// Mock devices data - expanded to include more devices
const devices = [
  {
    id: 1,
    type: "Laptop",
    brand: "Dell",
    model: "XPS 15",
    serialNumber: "XPS-9560-12345",
    status: "Assigned",
    purchaseDate: "2024-10-15",
    warrantyExpiry: "2026-10-15",
    assignedTo: {
      id: 1,
      name: "John Doe",
      email: "john.doe@company.com",
      department: "Engineering",
      position: "Senior Developer",
    },
    assignDate: "2024-12-15",
    history: [
      {
        id: 1,
        action: "Assigned",
        date: "2024-12-15",
        employee: {
          id: 1,
          name: "John Doe",
          department: "Engineering",
        },
        notes: "Initial assignment",
      },
    ],
    specs: {
      processor: "Intel Core i7-11800H",
      ram: "16GB DDR4",
      storage: "512GB SSD",
      display: '15.6" 4K UHD',
      graphics: "NVIDIA GeForce RTX 3050",
    },
  },
  {
    id: 2,
    type: "Laptop",
    brand: "Apple",
    model: "MacBook Pro",
    serialNumber: "MBP-2022-67890",
    status: "Assigned",
    purchaseDate: "2024-11-20",
    warrantyExpiry: "2026-11-20",
    assignedTo: {
      id: 2,
      name: "Jane Smith",
      email: "jane.smith@company.com",
      department: "Design",
      position: "UI/UX Designer",
    },
    assignDate: "2025-01-10",
    history: [
      {
        id: 2,
        action: "Assigned",
        date: "2025-01-10",
        employee: {
          id: 2,
          name: "Jane Smith",
          department: "Design",
        },
        notes: "Initial assignment",
      },
    ],
    specs: {
      processor: "Apple M1 Pro",
      ram: "16GB Unified Memory",
      storage: "512GB SSD",
      display: '14" Liquid Retina XDR',
      graphics: "16-core GPU",
    },
  },
  {
    id: 3,
    type: "Laptop",
    brand: "Lenovo",
    model: "ThinkPad X1",
    serialNumber: "TP-X1-54321",
    status: "Assigned",
    purchaseDate: "2024-09-05",
    warrantyExpiry: "2026-09-05",
    assignedTo: {
      id: 3,
      name: "Michael Johnson",
      email: "michael.johnson@company.com",
      department: "Sales",
      position: "Sales Manager",
    },
    assignDate: "2024-09-10",
    history: [
      {
        id: 3,
        action: "Assigned",
        date: "2024-09-10",
        employee: {
          id: 3,
          name: "Michael Johnson",
          department: "Sales",
        },
        notes: "Initial assignment",
      },
    ],
    specs: {
      processor: "Intel Core i7-1165G7",
      ram: "16GB DDR4",
      storage: "1TB SSD",
      display: '14" FHD',
      graphics: "Intel Iris Xe",
    },
  },
  {
    id: 4,
    type: "Tablet",
    brand: "Apple",
    model: "iPad Pro",
    serialNumber: "IPAD-2024-23456",
    status: "Available",
    purchaseDate: "2025-01-15",
    warrantyExpiry: "2027-01-15",
    assignedTo: null,
    assignDate: null,
    history: [
      {
        id: 4,
        action: "Purchased",
        date: "2025-01-15",
        employee: null,
        notes: "New device added to inventory",
      },
    ],
    specs: {
      processor: "Apple M2",
      ram: "8GB",
      storage: "256GB",
      display: '11" Liquid Retina',
      graphics: "Apple GPU",
    },
  },
  {
    id: 5,
    type: "Monitor",
    brand: "Dell",
    model: "U2720Q",
    serialNumber: "U2720Q-34567",
    status: "Assigned",
    purchaseDate: "2024-08-20",
    warrantyExpiry: "2026-08-20",
    assignedTo: {
      id: 4,
      name: "James Wilson",
      email: "james.wilson@company.com",
      department: "Marketing",
      position: "Marketing Specialist",
    },
    assignDate: "2025-04-03",
    history: [
      {
        id: 5,
        action: "Assigned",
        date: "2025-04-03",
        employee: {
          id: 4,
          name: "James Wilson",
          department: "Marketing",
        },
        notes: "Initial assignment",
      },
    ],
    specs: {
      display: '27" 4K UHD',
      ports: "HDMI, DisplayPort, USB-C",
      resolution: "3840 x 2160",
    },
  },
  {
    id: 6,
    type: "Laptop",
    brand: "HP",
    model: "EliteBook",
    serialNumber: "EB-2023-45678",
    status: "Maintenance",
    purchaseDate: "2023-12-10",
    warrantyExpiry: "2025-12-10",
    assignedTo: null,
    assignDate: null,
    history: [
      {
        id: 6,
        action: "Assigned",
        date: "2024-01-15",
        employee: {
          id: 5,
          name: "Emily Davis",
          department: "HR",
        },
        notes: "Initial assignment",
      },
      {
        id: 7,
        action: "Surrendered",
        date: "2025-03-20",
        employee: {
          id: 5,
          name: "Emily Davis",
          department: "HR",
        },
        notes: "Device returned due to hardware issues",
      },
      {
        id: 8,
        action: "Maintenance",
        date: "2025-03-25",
        employee: null,
        notes: "Sent for repair - keyboard replacement",
      },
    ],
    specs: {
      processor: "Intel Core i5-1135G7",
      ram: "8GB DDR4",
      storage: "256GB SSD",
      display: '14" FHD',
      graphics: "Intel Iris Xe",
    },
  },
]

export default function DeviceBySerialPage({ params }: { params: { serial: string } }) {
  const router = useRouter()
  const [device, setDevice] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Simulate API call to find device by serial number
    const fetchDevice = async () => {
      try {
        // In a real app, this would be an API call
        await new Promise((resolve) => setTimeout(resolve, 1000))

        // Find device by serial number - make it case insensitive
        const foundDevice = devices.find(
          (d) =>
            d.serialNumber.toLowerCase() === params.serial.toLowerCase() ||
            d.serialNumber.replace(/-/g, "").toLowerCase() === params.serial.replace(/-/g, "").toLowerCase(),
        )

        if (foundDevice) {
          setDevice(foundDevice)
        } else {
          setError("Device with this serial number not found")
        }
      } catch (error) {
        setError("Error fetching device information")
      } finally {
        setLoading(false)
      }
    }

    fetchDevice()
  }, [params.serial])

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center">
        <h1 className="text-2xl font-bold">Loading...</h1>
        <p className="text-muted-foreground">Searching for device with serial number {params.serial}</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col">
        
        <main className="flex-1 container py-8">
          <div className="flex items-center gap-2 mb-6">
            <Button variant="outline" size="icon" asChild>
              <Link href="/asset-manager/devices">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <h1 className="text-3xl font-bold tracking-tight">Device Lookup</h1>
          </div>

          <Alert variant="destructive">
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>

          <div className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Try another search</CardTitle>
                <CardDescription>
                  The serial number you entered was not found. Please check the serial number and try again.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p>Tips for finding devices:</p>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>Check for typos in the serial number</li>
                    <li>Try removing hyphens or spaces</li>
                    <li>Make sure the serial number is from a device in the system</li>
                    <li>Contact IT support if you believe this is an error</li>
                  </ul>

                  <div className="pt-4">
                    <Button asChild>
                      <Link href="/asset-manager/devices">Browse All Devices</Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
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
              <Button variant="outline" size="icon" asChild>
                <Link href="/asset-manager/devices">
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              </Button>
              <div>
                <h1 className="text-3xl font-bold tracking-tight">Device Lookup</h1>
                <p className="text-muted-foreground">Serial Number: {params.serial}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button asChild>
                <Link href={`/asset-manager/devices/${device.id}`}>View Full Details</Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="container py-4">
          <Tabs defaultValue="details">
            <TabsList className="mb-4">
              <TabsTrigger value="details">Device Details</TabsTrigger>
              <TabsTrigger value="history">History</TabsTrigger>
              <TabsTrigger value="forms">Accountability Forms</TabsTrigger>
            </TabsList>

            <TabsContent value="details">
              <Card>
                <CardHeader>
                  <CardTitle>Device Information</CardTitle>
                  <CardDescription>Details for device with serial number {device.serialNumber}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div>
                      <h3 className="text-lg font-medium mb-4">Device Details</h3>
                      <div className="space-y-4">
                        <div>
                          <h4 className="text-sm font-medium text-muted-foreground">Type</h4>
                          <p>{device.type}</p>
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-muted-foreground">Brand & Model</h4>
                          <p>
                            {device.brand} {device.model}
                          </p>
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-muted-foreground">Serial Number</h4>
                          <p>{device.serialNumber}</p>
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-muted-foreground">Status</h4>
                          <div className="mt-1">
                            <Badge
                              variant={
                                device.status === "Assigned"
                                  ? "default"
                                  : device.status === "Available"
                                    ? "outline"
                                    : "secondary"
                              }
                            >
                              {device.status}
                            </Badge>
                          </div>
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-muted-foreground">Purchase Date</h4>
                          <p>{device.purchaseDate}</p>
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-muted-foreground">Warranty Expiry</h4>
                          <p>{device.warrantyExpiry}</p>
                        </div>
                      </div>
                    </div>

                    {device.status === "Assigned" && (
                      <div>
                        <h3 className="text-lg font-medium mb-4">Current Assignment</h3>
                        <div className="flex items-center gap-4 mb-4">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                            <User className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <h4 className="font-medium">{device.assignedTo.name}</h4>
                            <p className="text-sm text-muted-foreground">{device.assignedTo.position}</p>
                          </div>
                        </div>
                        <div className="space-y-4">
                          <div>
                            <h4 className="text-sm font-medium text-muted-foreground">Department</h4>
                            <p>{device.assignedTo.department}</p>
                          </div>
                          <div>
                            <h4 className="text-sm font-medium text-muted-foreground">Email</h4>
                            <p>{device.assignedTo.email}</p>
                          </div>
                          <div>
                            <h4 className="text-sm font-medium text-muted-foreground">Assign Date</h4>
                            <p>{device.assignDate}</p>
                          </div>
                        </div>
                        <div className="mt-4 flex gap-2">
                          <Button variant="outline" asChild>
                            <Link href={`/asset-manager/employees/${device.assignedTo.id}`}>
                              <User className="mr-2 h-4 w-4" />
                              View Employee
                            </Link>
                          </Button>
                          <Button variant="outline" asChild>
                            <Link href={`/asset-manager/devices/${device.id}/surrender`}>Record Surrender</Link>
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>

                  <Separator className="my-6" />

                  <div className="flex justify-end gap-2">
                    <Button variant="outline" asChild>
                      <Link href="/asset-manager/devices">Back to Devices</Link>
                    </Button>
                    <Button asChild>
                      <Link href={`/asset-manager/devices/${device.id}`}>View Full Details</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="history">
              <Card>
                <CardHeader>
                  <CardTitle>Device History</CardTitle>
                  <CardDescription>Complete history of this device</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {device.history && device.history.length > 0 ? (
                      device.history.map((historyItem: any, index: number) => (
                        <div key={historyItem.id} className="relative pl-6 pb-6">
                          {index < device.history.length - 1 && (
                            <div className="absolute top-0 left-2 h-full w-px bg-border" />
                          )}
                          <div className="absolute top-0 left-0 h-4 w-4 rounded-full border border-primary bg-background" />
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-medium">{historyItem.action}</h4>
                              <Badge variant="outline">{historyItem.date}</Badge>
                            </div>
                            {historyItem.employee && (
                              <p className="text-sm">
                                {historyItem.employee.name} ({historyItem.employee.department})
                              </p>
                            )}
                            <p className="text-sm text-muted-foreground">{historyItem.notes}</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p>No history available for this device.</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="forms">
              <Card>
                <CardHeader>
                  <CardTitle>Accountability Forms</CardTitle>
                  <CardDescription>Forms associated with this device</CardDescription>
                </CardHeader>
                <CardContent>
                  {device.status === "Assigned" ? (
                    <div className="space-y-4">
                      <div className="rounded-md border p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <FileText className="h-5 w-5 text-primary" />
                            <div>
                              <h4 className="font-medium">Current Assignment Form</h4>
                              <p className="text-sm text-muted-foreground">
                                Assigned to {device.assignedTo.name} on {device.assignDate}
                              </p>
                            </div>
                          </div>
                          <Badge variant="default">Signed</Badge>
                        </div>
                        <div className="mt-4 flex gap-2">
                          <Button size="sm" variant="outline" asChild>
                            <Link href={`/asset-manager/forms/ACC-${device.id}-${device.assignedTo.id}`}>
                              View Form
                            </Link>
                          </Button>
                          <Button size="sm" variant="outline">
                            Download PDF
                          </Button>
                        </div>
                      </div>

                      {device.history && device.history.length > 1 && (
                        <div>
                          <h4 className="text-sm font-medium mb-2">Previous Forms</h4>
                          <div className="space-y-2">
                            {device.history
                              .filter(
                                (h: any) =>
                                  h.action === "Assigned" && h.employee && h.employee.id !== device.assignedTo.id,
                              )
                              .map((historyItem: any) => (
                                <div key={`form-${historyItem.id}`} className="rounded-md border p-3">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                      <FileText className="h-4 w-4 text-muted-foreground" />
                                      <div>
                                        <p className="text-sm font-medium">{historyItem.employee.name}</p>
                                        <p className="text-xs text-muted-foreground">{historyItem.date}</p>
                                      </div>
                                    </div>
                                    <Button size="sm" variant="ghost" asChild>
                                      <Link href={`/asset-manager/forms/ACC-${device.id}-${historyItem.employee.id}`}>
                                        View
                                      </Link>
                                    </Button>
                                  </div>
                                </div>
                              ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                      <h3 className="text-lg font-medium">No Active Forms</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        This device is not currently assigned to any employee.
                      </p>
                      {device.history && device.history.filter((h: any) => h.action === "Assigned").length > 0 && (
                        <div className="mt-6">
                          <h4 className="text-sm font-medium mb-2">Previous Forms</h4>
                          <div className="space-y-2">
                            {device.history
                              .filter((h: any) => h.action === "Assigned" && h.employee)
                              .map((historyItem: any) => (
                                <div key={`form-${historyItem.id}`} className="rounded-md border p-3">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                      <FileText className="h-4 w-4 text-muted-foreground" />
                                      <div>
                                        <p className="text-sm font-medium">{historyItem.employee.name}</p>
                                        <p className="text-xs text-muted-foreground">{historyItem.date}</p>
                                      </div>
                                    </div>
                                    <Button size="sm" variant="ghost" asChild>
                                      <Link href={`/asset-manager/forms/ACC-${device.id}-${historyItem.employee.id}`}>
                                        View
                                      </Link>
                                    </Button>
                                  </div>
                                </div>
                              ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </section>
      </main>
    </div>
  )
}
