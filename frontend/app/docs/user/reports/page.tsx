"use client"

import Link from "next/link"
import { ArrowLeft, BarChart3, Calendar, CheckCircle, Download, FileText, Filter, Laptop, PieChart } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { MainNav } from "@/components/main-nav"
import { UserNav } from "@/components/user-nav"

export default function ReportsAnalyticsPage() {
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
              <h1 className="text-3xl font-bold tracking-tight">Reports & Analytics</h1>
              <p className="text-muted-foreground">Generating reports and analyzing data</p>
            </div>
          </div>

          <div className="prose prose-gray max-w-none">
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Overview</CardTitle>
                <CardDescription>
                  Comprehensive reporting tools for asset management insights and compliance
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  The reporting system provides detailed insights into your IT asset management operations. Generate
                  custom reports, track key metrics, and export data for analysis or compliance purposes.
                </p>
              </CardContent>
            </Card>

            <h2 className="text-2xl font-bold mb-4">Report Types</h2>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-8">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <BarChart3 className="h-4 w-4 text-blue-500" />
                    Device Reports
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Inventory status, assignments, and device lifecycle analytics
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <PieChart className="h-4 w-4 text-green-500" />
                    Employee Reports
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Staff assignments, department summaries, and user activity
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <FileText className="h-4 w-4 text-purple-500" />
                    Compliance Reports
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Audit trails, accountability forms, and regulatory compliance
                  </p>
                </CardContent>
              </Card>
            </div>

            <h2 className="text-2xl font-bold mb-4">Standard Reports</h2>

            <div className="space-y-4 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Device Inventory Report</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3">
                    Complete overview of all devices in your inventory with current status and assignment information.
                  </p>
                  <div className="grid gap-2 text-sm">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-3 w-3 text-green-500" />
                      <span>Device type and model breakdown</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-3 w-3 text-green-500" />
                      <span>Current assignment status</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-3 w-3 text-green-500" />
                      <span>Warranty and maintenance information</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-3 w-3 text-green-500" />
                      <span>Location and department distribution</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Assignment Summary Report</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3">
                    Detailed view of all current device assignments with employee information and assignment dates.
                  </p>
                  <div className="grid gap-2 text-sm">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-3 w-3 text-green-500" />
                      <span>Employee assignment details</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-3 w-3 text-green-500" />
                      <span>Assignment duration tracking</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-3 w-3 text-green-500" />
                      <span>Department and cost center allocation</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-3 w-3 text-green-500" />
                      <span>Accountability form status</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Activity History Report</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3">
                    Comprehensive audit trail of all system activities and changes over a specified time period.
                  </p>
                  <div className="grid gap-2 text-sm">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-3 w-3 text-green-500" />
                      <span>Device assignments and returns</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-3 w-3 text-green-500" />
                      <span>Status changes and updates</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-3 w-3 text-green-500" />
                      <span>User actions and timestamps</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-3 w-3 text-green-500" />
                      <span>System modifications and maintenance</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <h2 className="text-2xl font-bold mb-4">Custom Reports</h2>

            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Filter className="h-5 w-5 text-orange-500" />
                  Building Custom Reports
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Create tailored reports by selecting specific data fields, applying filters, and choosing date ranges
                  that meet your organization's unique requirements.
                </p>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-100 text-orange-600 text-sm font-medium">
                      1
                    </div>
                    <div>
                      <h4 className="font-medium">Select Report Type</h4>
                      <p className="text-sm text-muted-foreground">Choose from device, employee, or activity reports</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-100 text-orange-600 text-sm font-medium">
                      2
                    </div>
                    <div>
                      <h4 className="font-medium">Configure Filters</h4>
                      <p className="text-sm text-muted-foreground">
                        Apply date ranges, departments, device types, or status filters
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-100 text-orange-600 text-sm font-medium">
                      3
                    </div>
                    <div>
                      <h4 className="font-medium">Choose Data Fields</h4>
                      <p className="text-sm text-muted-foreground">
                        Select which information to include in your report
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-100 text-orange-600 text-sm font-medium">
                      4
                    </div>
                    <div>
                      <h4 className="font-medium">Generate & Export</h4>
                      <p className="text-sm text-muted-foreground">
                        Create the report and export in your preferred format
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <h2 className="text-2xl font-bold mb-4">Exporting Data</h2>

            <div className="space-y-6 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Download className="h-5 w-5 text-blue-500" />
                    Export Formats
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Export reports in multiple formats to suit different use cases and integration requirements.
                  </p>
                  <div className="grid gap-3 md:grid-cols-2">
                    <div>
                      <h4 className="font-medium mb-2 text-sm">Standard Formats</h4>
                      <ul className="space-y-1 text-sm text-muted-foreground">
                        <li>• PDF - Formatted reports for printing</li>
                        <li>• Excel (XLSX) - Spreadsheet analysis</li>
                        <li>• CSV - Data import/export</li>
                        <li>• JSON - API integration</li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2 text-sm">Use Cases</h4>
                      <ul className="space-y-1 text-sm text-muted-foreground">
                        <li>• Executive presentations</li>
                        <li>• Financial analysis</li>
                        <li>• Compliance audits</li>
                        <li>• System integrations</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Data Privacy & Security</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    All exported data maintains the same security and access controls as the source system. Sensitive
                    information is protected and audit trails track all export activities.
                  </p>
                </CardContent>
              </Card>
            </div>

            <h2 className="text-2xl font-bold mb-4">Scheduled Reports</h2>

            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-green-500" />
                  Automated Report Generation
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Set up automated reports to be generated and delivered on a regular schedule. Perfect for monthly
                  summaries, quarterly reviews, or compliance reporting.
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Daily, weekly, monthly, or quarterly schedules</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Email delivery to specified recipients</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Automatic archiving and retention</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Customizable report parameters</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <h2 className="text-2xl font-bold mb-4">Analytics Dashboard</h2>

            <div className="space-y-6 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle>Key Performance Indicators</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Monitor important metrics through visual dashboards and charts that provide real-time insights into
                    your asset management performance.
                  </p>
                  <div className="grid gap-3 md:grid-cols-2">
                    <div>
                      <h4 className="font-medium mb-2 text-sm">Device Metrics</h4>
                      <ul className="space-y-1 text-sm text-muted-foreground">
                        <li>• Utilization rates</li>
                        <li>• Assignment efficiency</li>
                        <li>• Maintenance costs</li>
                        <li>• Lifecycle tracking</li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2 text-sm">Operational Metrics</h4>
                      <ul className="space-y-1 text-sm text-muted-foreground">
                        <li>• Form completion rates</li>
                        <li>• Response times</li>
                        <li>• Compliance scores</li>
                        <li>• User activity levels</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Trend Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Identify patterns and trends in your asset management data over time. Track seasonal variations,
                    growth patterns, and operational efficiency improvements.
                  </p>
                </CardContent>
              </Card>
            </div>

            <h2 className="text-2xl font-bold mb-4">Best Practices</h2>

            <div className="grid gap-4 md:grid-cols-2 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Regular Reporting</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Establish a regular reporting schedule to track performance and identify issues early. Use automated
                    reports for consistency.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Data Validation</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Regularly validate report data accuracy and review filters to ensure reports contain the most
                    relevant and up-to-date information.
                  </p>
                </CardContent>
              </Card>
            </div>

            <h2 className="text-2xl font-bold mb-4">Next Steps</h2>

            <div className="grid gap-4 md:grid-cols-2">
              <Button asChild variant="outline" className="h-auto p-4">
                <Link href="/docs/user/history">
                  <div className="text-left">
                    <div className="font-medium">History & Tracking</div>
                    <div className="text-sm text-muted-foreground">Learn about audit trails and activity logs</div>
                  </div>
                </Link>
              </Button>

              <Button asChild variant="outline" className="h-auto p-4">
                <Link href="/docs/user/accountability">
                  <div className="text-left">
                    <div className="font-medium">Accountability Forms</div>
                    <div className="text-sm text-muted-foreground">Understand compliance reporting</div>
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
