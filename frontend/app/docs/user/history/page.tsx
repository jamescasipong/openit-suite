"use client"

import Link from "next/link"
import { ArrowLeft, CheckCircle, Clock, Eye, History, Laptop, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { MainNav } from "@/components/main-nav"
import { UserNav } from "@/components/user-nav"

export default function HistoryTrackingPage() {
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
              <h1 className="text-3xl font-bold tracking-tight">History & Tracking</h1>
              <p className="text-muted-foreground">Viewing and managing device history and audit trails</p>
            </div>
          </div>

          <div className="prose prose-gray max-w-none">
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Overview</CardTitle>
                <CardDescription>
                  Comprehensive tracking and audit capabilities for complete asset lifecycle visibility
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  The history and tracking system maintains detailed records of all activities, changes, and
                  transactions within the IT Asset Management System. This provides complete visibility into device
                  lifecycles, user actions, and system changes for compliance and operational purposes.
                </p>
              </CardContent>
            </Card>

            <h2 className="text-2xl font-bold mb-4">Activity Logs</h2>

            <div className="space-y-6 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <History className="h-5 w-5 text-blue-500" />
                    System Activity Tracking
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Every action performed in the system is automatically logged with detailed information including
                    user, timestamp, and specific changes made.
                  </p>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>User login and logout activities</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>Device creation, modification, and deletion</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>Employee record changes</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>Assignment and surrender transactions</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>Form generation and signature events</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Activity Categories</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3 text-sm">
                    <div className="flex items-center gap-3 p-3 border rounded-lg">
                      <div className="h-3 w-3 rounded-full bg-blue-500"></div>
                      <div>
                        <div className="font-medium">Device Activities</div>
                        <div className="text-muted-foreground">Creation, updates, assignments, and status changes</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 border rounded-lg">
                      <div className="h-3 w-3 rounded-full bg-green-500"></div>
                      <div>
                        <div className="font-medium">User Activities</div>
                        <div className="text-muted-foreground">Login sessions, profile changes, and system access</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 border rounded-lg">
                      <div className="h-3 w-3 rounded-full bg-purple-500"></div>
                      <div>
                        <div className="font-medium">Form Activities</div>
                        <div className="text-muted-foreground">Form creation, signatures, and completion status</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 border rounded-lg">
                      <div className="h-3 w-3 rounded-full bg-orange-500"></div>
                      <div>
                        <div className="font-medium">System Activities</div>
                        <div className="text-muted-foreground">Configuration changes, maintenance, and updates</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <h2 className="text-2xl font-bold mb-4">Device Timeline</h2>

            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-green-500" />
                  Complete Device History
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Each device maintains a complete chronological history from initial registration through retirement,
                  providing full lifecycle visibility.
                </p>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100 text-green-600 text-sm font-medium">
                      1
                    </div>
                    <div>
                      <h4 className="font-medium">Device Registration</h4>
                      <p className="text-sm text-muted-foreground">
                        Initial device entry with specifications and serial number
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100 text-green-600 text-sm font-medium">
                      2
                    </div>
                    <div>
                      <h4 className="font-medium">Assignment History</h4>
                      <p className="text-sm text-muted-foreground">
                        All employee assignments with dates and accountability forms
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100 text-green-600 text-sm font-medium">
                      3
                    </div>
                    <div>
                      <h4 className="font-medium">Status Changes</h4>
                      <p className="text-sm text-muted-foreground">
                        Maintenance, repairs, and operational status updates
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100 text-green-600 text-sm font-medium">
                      4
                    </div>
                    <div>
                      <h4 className="font-medium">Final Disposition</h4>
                      <p className="text-sm text-muted-foreground">Retirement, disposal, or transfer documentation</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <h2 className="text-2xl font-bold mb-4">Audit Trail</h2>

            <div className="space-y-6 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle>Compliance & Security</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    The audit trail provides tamper-evident records that meet compliance requirements for financial
                    audits, security reviews, and regulatory inspections.
                  </p>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>Immutable record keeping with cryptographic integrity</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>User identification and authentication tracking</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>IP address and session information logging</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>Before and after values for all changes</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Retention Policies</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Audit logs are retained according to configurable policies that meet your organization's compliance
                    requirements. Standard retention periods range from 1 to 7 years depending on the type of activity
                    and regulatory requirements.
                  </p>
                </CardContent>
              </Card>
            </div>

            <h2 className="text-2xl font-bold mb-4">Search & Filter</h2>

            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Search className="h-5 w-5 text-purple-500" />
                  Advanced Search Capabilities
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Powerful search and filtering tools help you quickly locate specific activities, devices, or time
                  periods within the extensive history records.
                </p>
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <h4 className="font-medium mb-2">Search Criteria</h4>
                    <ul className="space-y-1 text-sm text-muted-foreground">
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-green-500" />
                        Device serial numbers or asset tags
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-green-500" />
                        Employee names or IDs
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-green-500" />
                        Activity types and categories
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-green-500" />
                        Date ranges and time periods
                      </li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Filter Options</h4>
                    <ul className="space-y-1 text-sm text-muted-foreground">
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-green-500" />
                        User roles and permissions
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-green-500" />
                        Departments and locations
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-green-500" />
                        Device types and models
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-green-500" />
                        Status changes and events
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            <h2 className="text-2xl font-bold mb-4">Viewing History</h2>

            <div className="space-y-6 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Eye className="h-5 w-5 text-orange-500" />
                    History Views
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Access history information through multiple views designed for different use cases and user roles.
                  </p>
                  <div className="grid gap-3 text-sm">
                    <div className="flex items-center gap-3 p-3 border rounded-lg">
                      <div className="h-3 w-3 rounded-full bg-blue-500"></div>
                      <div>
                        <div className="font-medium">Device History View</div>
                        <div className="text-muted-foreground">Complete timeline for individual devices</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 border rounded-lg">
                      <div className="h-3 w-3 rounded-full bg-green-500"></div>
                      <div>
                        <div className="font-medium">Employee History View</div>
                        <div className="text-muted-foreground">All activities related to specific employees</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 border rounded-lg">
                      <div className="h-3 w-3 rounded-full bg-purple-500"></div>
                      <div>
                        <div className="font-medium">System Activity View</div>
                        <div className="text-muted-foreground">Chronological list of all system activities</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 border rounded-lg">
                      <div className="h-3 w-3 rounded-full bg-orange-500"></div>
                      <div>
                        <div className="font-medium">Audit Report View</div>
                        <div className="text-muted-foreground">Formatted reports for compliance and review</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Real-time Updates</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    History views are updated in real-time as activities occur in the system. You can monitor ongoing
                    activities and see immediate updates to device status and assignments.
                  </p>
                </CardContent>
              </Card>
            </div>

            <h2 className="text-2xl font-bold mb-4">Best Practices</h2>

            <div className="grid gap-4 md:grid-cols-2 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Regular Reviews</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Regularly review activity logs and device histories to identify patterns, issues, or opportunities
                    for process improvement.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Compliance Monitoring</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Use audit trails for compliance monitoring and prepare regular reports for internal audits and
                    regulatory reviews.
                  </p>
                </CardContent>
              </Card>
            </div>

            <h2 className="text-2xl font-bold mb-4">Next Steps</h2>

            <div className="grid gap-4 md:grid-cols-2">
              <Button asChild variant="outline" className="h-auto p-4">
                <Link href="/docs/user/reports">
                  <div className="text-left">
                    <div className="font-medium">Reports & Analytics</div>
                    <div className="text-sm text-muted-foreground">Learn about generating history reports</div>
                  </div>
                </Link>
              </Button>

              <Button asChild variant="outline" className="h-auto p-4">
                <Link href="/docs/user/getting-started">
                  <div className="text-left">
                    <div className="font-medium">Getting Started</div>
                    <div className="text-sm text-muted-foreground">Return to the basics guide</div>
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
