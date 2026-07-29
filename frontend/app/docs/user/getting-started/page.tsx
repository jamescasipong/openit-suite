"use client"

import Link from "next/link"
import { ArrowLeft, CheckCircle, Laptop, Monitor, Users } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { MainNav } from "@/components/main-nav"
import { UserNav } from "@/components/user-nav"

export default function GettingStartedPage() {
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
              <h1 className="text-3xl font-bold tracking-tight">Getting Started</h1>
              <p className="text-muted-foreground">Learn the basics of using the IT Asset Management System</p>
            </div>
          </div>

          <div className="prose prose-gray max-w-none">
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Welcome to IT Asset Management System</CardTitle>
                <CardDescription>
                  This comprehensive guide will help you get started with managing your organization's IT assets
                  efficiently.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  The IT Asset Management System is designed to help organizations track, manage, and maintain their IT
                  equipment and employee assignments. Whether you're managing laptops, monitors, tablets, or other
                  devices, this system provides a centralized platform for all your asset management needs.
                </p>
              </CardContent>
            </Card>

            <h2 className="text-2xl font-bold mb-4">System Overview</h2>

            <div className="grid gap-4 md:grid-cols-2 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Monitor className="h-5 w-5 text-blue-500" />
                    Device Management
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Track all your IT devices including laptops, desktops, monitors, tablets, and phones. Monitor their
                    status, assignments, and maintenance history.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-green-500" />
                    Employee Management
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Manage employee records, track device assignments, and handle onboarding and offboarding processes
                    seamlessly.
                  </p>
                </CardContent>
              </Card>
            </div>

            <h2 className="text-2xl font-bold mb-4">First Login</h2>

            <Card className="mb-6">
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-100 text-orange-600 text-sm font-medium">
                      1
                    </div>
                    <div>
                      <h4 className="font-medium">Access the Login Page</h4>
                      <p className="text-sm text-muted-foreground">Navigate to the system URL and click "Sign In"</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-100 text-orange-600 text-sm font-medium">
                      2
                    </div>
                    <div>
                      <h4 className="font-medium">Enter Your Credentials</h4>
                      <p className="text-sm text-muted-foreground">
                        Use your company email and password provided by your IT administrator
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-100 text-orange-600 text-sm font-medium">
                      3
                    </div>
                    <div>
                      <h4 className="font-medium">Explore the Dashboard</h4>
                      <p className="text-sm text-muted-foreground">
                        Familiarize yourself with the main dashboard and navigation menu
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <h2 className="text-2xl font-bold mb-4">Dashboard Navigation</h2>

            <Card className="mb-6">
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Main Navigation</h4>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <strong>Dashboard:</strong> Overview of system status and recent activities
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <strong>Devices:</strong> Manage and track all IT devices
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <strong>Employees:</strong> Manage employee records and assignments
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <strong>History:</strong> View complete activity logs and audit trails
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <strong>Reports:</strong> Generate and download various reports
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            <h2 className="text-2xl font-bold mb-4">Basic Concepts</h2>

            <div className="space-y-6 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle>Device Lifecycle</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3">Devices in the system go through various states:</p>
                  <div className="grid gap-2 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-gray-400"></div>
                      <span>
                        <strong>Available:</strong> Device is ready for assignment
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-green-500"></div>
                      <span>
                        <strong>Assigned:</strong> Device is currently assigned to an employee
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-yellow-500"></div>
                      <span>
                        <strong>Maintenance:</strong> Device is under repair or maintenance
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-red-500"></div>
                      <span>
                        <strong>Retired:</strong> Device is no longer in use
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Accountability Forms</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    When devices are assigned to employees, digital accountability forms are generated that require
                    employee signatures. These forms ensure proper documentation and responsibility for assigned
                    equipment.
                  </p>
                </CardContent>
              </Card>
            </div>

            <h2 className="text-2xl font-bold mb-4">Next Steps</h2>

            <div className="grid gap-4 md:grid-cols-2">
              <Button asChild variant="outline" className="h-auto p-4">
                <Link href="/docs/user/devices">
                  <div className="text-left">
                    <div className="font-medium">Device Management</div>
                    <div className="text-sm text-muted-foreground">Learn how to add and manage devices</div>
                  </div>
                </Link>
              </Button>

              <Button asChild variant="outline" className="h-auto p-4">
                <Link href="/docs/user/employees">
                  <div className="text-left">
                    <div className="font-medium">Employee Management</div>
                    <div className="text-sm text-muted-foreground">Manage employee records and assignments</div>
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
