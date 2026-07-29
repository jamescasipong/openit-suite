"use client"

import Link from "next/link"
import { ArrowLeft, CheckCircle, Laptop, Monitor, Plus, Search, Smartphone, Tablet } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { MainNav } from "@/components/main-nav"
import { UserNav } from "@/components/user-nav"

export default function DeviceManagementPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b bg-background">
        <div className="container flex h-16 items-center justify-between py-4">
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
              <Laptop className="h-5 w-5 text-orange-500" />
              <span>IT Management Suite</span>
            </Link>
            <MainNav />
          </div>
          <UserNav />
        </div>
      </header>
      <main className="flex-1">
        <section className="container py-8 max-w-4xl">
          <div className="flex items-center gap-2 mb-6">
            <Button variant="outline" size="icon" asChild>
              <Link href="/docs/user">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Device Management</h1>
              <p className="text-muted-foreground">Complete guide to managing IT devices in the system</p>
            </div>
          </div>

          <div className="prose prose-gray max-w-none">
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Overview</CardTitle>
                <CardDescription>
                  Device management is the core functionality of the IT Asset Management System
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  The device management module allows you to track, assign, and maintain all IT equipment in your
                  organization. From laptops and desktops to mobile devices and peripherals, you can manage the complete
                  lifecycle of your assets.
                </p>
              </CardContent>
            </Card>

            <h2 className="text-2xl font-bold mb-4">Device Types</h2>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Laptop className="h-4 w-4 text-blue-500" />
                    Laptops
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">Portable computers for mobile work</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Monitor className="h-4 w-4 text-green-500" />
                    Monitors
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">External displays and screens</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Tablet className="h-4 w-4 text-purple-500" />
                    Tablets
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">Portable touchscreen devices</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Smartphone className="h-4 w-4 text-orange-500" />
                    Phones
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">Mobile phones and smartphones</p>
                </CardContent>
              </Card>
            </div>

            <h2 className="text-2xl font-bold mb-4">Adding Devices</h2>

            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5 text-green-500" />
                  How to Add a New Device
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-100 text-orange-600 text-sm font-medium">
                      1
                    </div>
                    <div>
                      <h4 className="font-medium">Navigate to Devices</h4>
                      <p className="text-sm text-muted-foreground">
                        Go to the Devices section from the main navigation
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-100 text-orange-600 text-sm font-medium">
                      2
                    </div>
                    <div>
                      <h4 className="font-medium">Click "Add Device"</h4>
                      <p className="text-sm text-muted-foreground">
                        Use the "Add Device" button to open the device creation form
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-100 text-orange-600 text-sm font-medium">
                      3
                    </div>
                    <div>
                      <h4 className="font-medium">Fill Required Information</h4>
                      <p className="text-sm text-muted-foreground">
                        Enter device details including serial number, model, and specifications
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-100 text-orange-600 text-sm font-medium">
                      4
                    </div>
                    <div>
                      <h4 className="font-medium">Save Device</h4>
                      <p className="text-sm text-muted-foreground">
                        Review and save the device to add it to your inventory
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <h2 className="text-2xl font-bold mb-4">Device Assignment</h2>

            <div className="space-y-6 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle>Assigning Devices to Employees</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    When you assign a device to an employee, the system automatically creates an accountability form
                    that requires the employee's digital signature.
                  </p>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>Select an available device from the devices list</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>Choose the employee to assign the device to</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>Set assignment date and any special conditions</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>Generate accountability form for employee signature</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Bulk Assignment</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    For large deployments, you can assign multiple devices at once using the bulk assignment feature.
                    This is particularly useful for new employee onboarding or department-wide equipment updates.
                  </p>
                </CardContent>
              </Card>
            </div>

            <h2 className="text-2xl font-bold mb-4">Status Tracking</h2>

            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Device Status Types</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3 text-sm">
                  <div className="flex items-center gap-3 p-3 border rounded-lg">
                    <div className="h-3 w-3 rounded-full bg-gray-400"></div>
                    <div>
                      <div className="font-medium">Available</div>
                      <div className="text-muted-foreground">Device is ready for assignment</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 border rounded-lg">
                    <div className="h-3 w-3 rounded-full bg-green-500"></div>
                    <div>
                      <div className="font-medium">Assigned</div>
                      <div className="text-muted-foreground">Device is currently assigned to an employee</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 border rounded-lg">
                    <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
                    <div>
                      <div className="font-medium">Maintenance</div>
                      <div className="text-muted-foreground">Device is under repair or maintenance</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 border rounded-lg">
                    <div className="h-3 w-3 rounded-full bg-red-500"></div>
                    <div>
                      <div className="font-medium">Retired</div>
                      <div className="text-muted-foreground">Device is no longer in use</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <h2 className="text-2xl font-bold mb-4">Device History</h2>

            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Search className="h-5 w-5 text-blue-500" />
                  Viewing Device History
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Every device maintains a complete history of all activities, assignments, and status changes. This
                  provides a full audit trail for compliance and tracking purposes.
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Assignment and surrender dates</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Status changes and reasons</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Maintenance records and repairs</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Employee assignment history</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <h2 className="text-2xl font-bold mb-4">Best Practices</h2>

            <div className="grid gap-4 md:grid-cols-2 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Regular Updates</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Keep device information up to date, including software versions, warranty status, and physical
                    condition.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Proper Documentation</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Always document device issues, repairs, and any special configurations or requirements.
                  </p>
                </CardContent>
              </Card>
            </div>

            <h2 className="text-2xl font-bold mb-4">Next Steps</h2>

            <div className="grid gap-4 md:grid-cols-2">
              <Button asChild variant="outline" className="h-auto p-4">
                <Link href="/docs/user/employees">
                  <div className="text-left">
                    <div className="font-medium">Employee Management</div>
                    <div className="text-sm text-muted-foreground">Learn about managing employee records</div>
                  </div>
                </Link>
              </Button>

              <Button asChild variant="outline" className="h-auto p-4">
                <Link href="/docs/user/accountability">
                  <div className="text-left">
                    <div className="font-medium">Accountability Forms</div>
                    <div className="text-sm text-muted-foreground">Understand digital signature processes</div>
                  </div>
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
