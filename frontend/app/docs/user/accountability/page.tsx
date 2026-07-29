"use client"

import Link from "next/link"
import { ArrowLeft, CheckCircle, FileText, Laptop, PenTool, Shield, FilePenLineIcon as Signature } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { MainNav } from "@/components/main-nav"
import { UserNav } from "@/components/user-nav"

export default function AccountabilityFormsPage() {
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
              <h1 className="text-3xl font-bold tracking-tight">Accountability Forms</h1>
              <p className="text-muted-foreground">Digital signature and accountability processes</p>
            </div>
          </div>

          <div className="prose prose-gray max-w-none">
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Overview</CardTitle>
                <CardDescription>
                  Accountability forms ensure proper documentation and responsibility for assigned equipment
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  The accountability form system creates legally binding digital documents that establish clear
                  responsibility for IT equipment. When devices are assigned to employees, forms are automatically
                  generated and require digital signatures to complete the assignment process.
                </p>
              </CardContent>
            </Card>

            <h2 className="text-2xl font-bold mb-4">Form Types</h2>

            <div className="grid gap-4 md:grid-cols-2 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <FileText className="h-4 w-4 text-blue-500" />
                    Assignment Forms
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Generated when devices are assigned to employees. Includes device details, terms of use, and
                    employee responsibilities.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Shield className="h-4 w-4 text-green-500" />
                    Surrender Forms
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Created when devices are returned. Documents the condition of equipment and confirms proper return.
                  </p>
                </CardContent>
              </Card>
            </div>

            <h2 className="text-2xl font-bold mb-4">Creating Forms</h2>

            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Automatic Form Generation</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Forms are automatically created when you assign or surrender devices. The system includes all relevant
                  information and generates a unique form ID for tracking.
                </p>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-100 text-orange-600 text-sm font-medium">
                      1
                    </div>
                    <div>
                      <h4 className="font-medium">Device Assignment</h4>
                      <p className="text-sm text-muted-foreground">
                        When you assign a device, the system automatically creates an accountability form
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-100 text-orange-600 text-sm font-medium">
                      2
                    </div>
                    <div>
                      <h4 className="font-medium">Form Population</h4>
                      <p className="text-sm text-muted-foreground">
                        All device and employee details are automatically included
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-100 text-orange-600 text-sm font-medium">
                      3
                    </div>
                    <div>
                      <h4 className="font-medium">Notification Sent</h4>
                      <p className="text-sm text-muted-foreground">Employee receives notification to sign the form</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <h2 className="text-2xl font-bold mb-4">Digital Signatures</h2>

            <div className="space-y-6 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Signature className="h-5 w-5 text-purple-500" />
                    Signature Process
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Employees can sign forms using their mouse, touchpad, or touch screen. The system captures the
                    signature along with timestamp and IP address for security.
                  </p>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>Secure signature capture with encryption</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>Timestamp and IP address logging</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>Automatic form completion and filing</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>PDF generation for records</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Signature Requirements</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <h4 className="font-medium mb-2">Employee Signature</h4>
                      <ul className="space-y-1 text-sm text-muted-foreground">
                        <li>• Acknowledges receipt of equipment</li>
                        <li>• Agrees to terms and conditions</li>
                        <li>• Accepts responsibility for care</li>
                        <li>• Confirms understanding of policies</li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">Supervisor Signature</h4>
                      <ul className="space-y-1 text-sm text-muted-foreground">
                        <li>• Authorizes equipment assignment</li>
                        <li>• Confirms business need</li>
                        <li>• Approves equipment specifications</li>
                        <li>• Takes departmental responsibility</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <h2 className="text-2xl font-bold mb-4">Form Status</h2>

            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Status Types</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3 text-sm">
                  <div className="flex items-center gap-3 p-3 border rounded-lg">
                    <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
                    <div>
                      <div className="font-medium">Pending</div>
                      <div className="text-muted-foreground">Form created, waiting for signatures</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 border rounded-lg">
                    <div className="h-3 w-3 rounded-full bg-blue-500"></div>
                    <div>
                      <div className="font-medium">Partially Signed</div>
                      <div className="text-muted-foreground">Some signatures collected, others pending</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 border rounded-lg">
                    <div className="h-3 w-3 rounded-full bg-green-500"></div>
                    <div>
                      <div className="font-medium">Completed</div>
                      <div className="text-muted-foreground">All required signatures collected</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 border rounded-lg">
                    <div className="h-3 w-3 rounded-full bg-red-500"></div>
                    <div>
                      <div className="font-medium">Expired</div>
                      <div className="text-muted-foreground">Form expired before completion</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <h2 className="text-2xl font-bold mb-4">Document Management</h2>

            <div className="space-y-6 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PenTool className="h-5 w-5 text-orange-500" />
                    Form Storage & Retrieval
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    All completed forms are automatically stored as PDF documents with secure access controls. You can
                    retrieve forms for audits, compliance, or reference purposes.
                  </p>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>Automatic PDF generation and storage</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>Searchable by employee, device, or date</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>Secure access with audit logging</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>Long-term retention for compliance</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Form Templates</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    The system uses customizable templates that can be modified to meet your organization's specific
                    requirements. Templates include standard terms, conditions, and legal language appropriate for
                    equipment accountability.
                  </p>
                </CardContent>
              </Card>
            </div>

            <h2 className="text-2xl font-bold mb-4">Compliance & Legal</h2>

            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Legal Validity</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Digital signatures captured through the system are legally binding and meet electronic signature
                  standards. The system maintains detailed audit trails for legal compliance.
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Compliant with electronic signature laws</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Detailed audit trails and timestamps</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Secure storage and access controls</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Tamper-evident document integrity</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <h2 className="text-2xl font-bold mb-4">Best Practices</h2>

            <div className="grid gap-4 md:grid-cols-2 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Timely Completion</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Ensure forms are signed promptly after device assignment. Set up notifications and reminders for
                    pending signatures.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Regular Reviews</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Periodically review completed forms and update templates as needed to reflect policy changes or
                    legal requirements.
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
                    <div className="text-sm text-muted-foreground">Learn about generating accountability reports</div>
                  </div>
                </Link>
              </Button>

              <Button asChild variant="outline" className="h-auto p-4">
                <Link href="/docs/user/history">
                  <div className="text-left">
                    <div className="font-medium">History & Tracking</div>
                    <div className="text-sm text-muted-foreground">Understand audit trails and form history</div>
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
