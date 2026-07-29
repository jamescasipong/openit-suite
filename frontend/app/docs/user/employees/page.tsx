"use client"

import Link from "next/link"
import { ArrowLeft, CheckCircle, Laptop, Upload, UserPlus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { MainNav } from "@/components/main-nav"
import { UserNav } from "@/components/user-nav"

export default function EmployeeManagementPage() {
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
              <h1 className="text-3xl font-bold tracking-tight">Employee Management</h1>
              <p className="text-muted-foreground">Managing employee records and device assignments</p>
            </div>
          </div>

          <div className="prose prose-gray max-w-none">
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Overview</CardTitle>
                <CardDescription>
                  Employee management is essential for tracking device assignments and accountability
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  The employee management module allows you to maintain comprehensive records of all staff members,
                  track their device assignments, and manage the complete lifecycle from onboarding to offboarding.
                </p>
              </CardContent>
            </Card>

            <h2 className="text-2xl font-bold mb-4">Adding Employees</h2>

            <div className="grid gap-6 md:grid-cols-2 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <UserPlus className="h-5 w-5 text-green-500" />
                    Individual Addition
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-100 text-orange-600 text-sm font-medium">
                        1
                      </div>
                      <div>
                        <h4 className="font-medium text-sm">Navigate to Employees</h4>
                        <p className="text-xs text-muted-foreground">Go to the Employees section</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-100 text-orange-600 text-sm font-medium">
                        2
                      </div>
                      <div>
                        <h4 className="font-medium text-sm">Click "Add Employee"</h4>
                        <p className="text-xs text-muted-foreground">Open the employee creation form</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-100 text-orange-600 text-sm font-medium">
                        3
                      </div>
                      <div>
                        <h4 className="font-medium text-sm">Enter Details</h4>
                        <p className="text-xs text-muted-foreground">Fill in employee information</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-100 text-orange-600 text-sm font-medium">
                        4
                      </div>
                      <div>
                        <h4 className="font-medium text-sm">Save Record</h4>
                        <p className="text-xs text-muted-foreground">Create the employee profile</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Upload className="h-5 w-5 text-blue-500" />
                    Bulk Import
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-blue-600 text-sm font-medium">
                        1
                      </div>
                      <div>
                        <h4 className="font-medium text-sm">Prepare CSV File</h4>
                        <p className="text-xs text-muted-foreground">Format employee data in CSV</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-blue-600 text-sm font-medium">
                        2
                      </div>
                      <div>
                        <h4 className="font-medium text-sm">Use Import Feature</h4>
                        <p className="text-xs text-muted-foreground">Access the bulk import tool</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-blue-600 text-sm font-medium">
                        3
                      </div>
                      <div>
                        <h4 className="font-medium text-sm">Upload & Validate</h4>
                        <p className="text-xs text-muted-foreground">Upload file and check data</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-blue-600 text-sm font-medium">
                        4
                      </div>
                      <div>
                        <h4 className="font-medium text-sm">Import Records</h4>
                        <p className="text-xs text-muted-foreground">Complete the bulk import</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <h2 className="text-2xl font-bold mb-4">Employee Profiles</h2>

            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Required Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <h4 className="font-medium mb-2">Basic Information</h4>
                    <ul className="space-y-1 text-sm text-muted-foreground">
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-green-500" />
                        Full Name
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-green-500" />
                        Employee ID
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-green-500" />
                        Email Address
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-green-500" />
                        Phone Number
                      </li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Work Information</h4>
                    <ul className="space-y-1 text-sm text-muted-foreground">
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-green-500" />
                        Department
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-green-500" />
                        Position/Title
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-green-500" />
                        Manager/Supervisor
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-green-500" />
                        Start Date
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            <h2 className="text-2xl font-bold mb-4">Device Assignments</h2>

            <div className="space-y-6 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle>Assigning Devices to Employees</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    You can assign devices to employees directly from their profile page or from the device management
                    section.
                  </p>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>View all devices currently assigned to an employee</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>Assign new devices with automatic form generation</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>Track assignment history and dates</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>Manage device returns and surrenders</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Assignment Workflow</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center gap-4 p-3 border rounded-lg">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-600 text-sm font-medium">
                        1
                      </div>
                      <div>
                        <div className="font-medium text-sm">Select Device</div>
                        <div className="text-xs text-muted-foreground">Choose an available device from inventory</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 p-3 border rounded-lg">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-600 text-sm font-medium">
                        2
                      </div>
                      <div>
                        <div className="font-medium text-sm">Generate Form</div>
                        <div className="text-xs text-muted-foreground">
                          System creates accountability form automatically
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 p-3 border rounded-lg">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-600 text-sm font-medium">
                        3
                      </div>
                      <div>
                        <div className="font-medium text-sm">Employee Signature</div>
                        <div className="text-xs text-muted-foreground">Employee signs form digitally</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 p-3 border rounded-lg">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-600 text-sm font-medium">
                        4
                      </div>
                      <div>
                        <div className="font-medium text-sm">Assignment Complete</div>
                        <div className="text-xs text-muted-foreground">Device status updated to assigned</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <h2 className="text-2xl font-bold mb-4">Offboarding Process</h2>

            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Employee Departure Checklist</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  When an employee leaves the organization, follow this checklist to ensure all devices are properly
                  returned.
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Review all devices assigned to the employee</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Schedule device return appointments</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Process device surrenders in the system</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Update employee status to inactive</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Generate final accountability report</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <h2 className="text-2xl font-bold mb-4">Employee Search & Filtering</h2>

            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Finding Employees</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Use the search and filter features to quickly locate employee records:
                </p>
                <div className="grid gap-3 md:grid-cols-2">
                  <div>
                    <h4 className="font-medium mb-2 text-sm">Search Options</h4>
                    <ul className="space-y-1 text-sm text-muted-foreground">
                      <li>• Name or Employee ID</li>
                      <li>• Email address</li>
                      <li>• Department</li>
                      <li>• Device assignments</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2 text-sm">Filter Options</h4>
                    <ul className="space-y-1 text-sm text-muted-foreground">
                      <li>• Active/Inactive status</li>
                      <li>• Department</li>
                      <li>• Number of assigned devices</li>
                      <li>• Recent activity</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            <h2 className="text-2xl font-bold mb-4">Next Steps</h2>

            <div className="grid gap-4 md:grid-cols-2">
              <Button asChild variant="outline" className="h-auto p-4">
                <Link href="/docs/user/accountability">
                  <div className="text-left">
                    <div className="font-medium">Accountability Forms</div>
                    <div className="text-sm text-muted-foreground">Learn about digital signature processes</div>
                  </div>
                </Link>
              </Button>

              <Button asChild variant="outline" className="h-auto p-4">
                <Link href="/docs/user/devices">
                  <div className="text-left">
                    <div className="font-medium">Device Management</div>
                    <div className="text-sm text-muted-foreground">Understand device assignment workflows</div>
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
