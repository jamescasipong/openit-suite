"use client"

import Link from "next/link"
import { ArrowLeft, Code, Copy, Laptop } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { MainNav } from "@/components/main-nav"
import { UserNav } from "@/components/user-nav"

export default function APIReferencePage() {
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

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
        <section className="container py-8 max-w-6xl">
          <div className="flex items-center gap-2 mb-6">
            <Button variant="outline" size="icon" asChild>
              <Link href="/docs">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">API Reference</h1>
              <p className="text-muted-foreground">Complete API documentation for the IT Asset Management System</p>
            </div>
          </div>

          <div className="mb-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Code className="h-5 w-5" />
                  Base URL
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-muted p-4 rounded-lg font-mono text-sm relative">
                  <div>https://your-domain.com/api</div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute top-2 right-2"
                    onClick={() => copyToClipboard("https://your-domain.com/api")}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="authentication" className="space-y-6">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="authentication">Authentication</TabsTrigger>
              <TabsTrigger value="devices">Devices</TabsTrigger>
              <TabsTrigger value="employees">Employees</TabsTrigger>
              <TabsTrigger value="assignments">Assignments</TabsTrigger>
              <TabsTrigger value="reports">Reports</TabsTrigger>
            </TabsList>

            <TabsContent value="authentication" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Authentication</CardTitle>
                  <CardDescription>API authentication using JWT tokens</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h4 className="font-medium mb-2">Login</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">POST</Badge>
                        <code className="text-sm">/api/auth/login</code>
                      </div>
                      <div className="bg-muted p-4 rounded-lg text-sm">
                        <div className="font-mono">
                          <div>{"{"}</div>
                          <div className="ml-4">"email": "user@company.com",</div>
                          <div className="ml-4">"password": "password123"</div>
                          <div>{"}"}</div>
                        </div>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        <strong>Response:</strong> Returns JWT token and user information
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Register</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">POST</Badge>
                        <code className="text-sm">/api/auth/register</code>
                      </div>
                      <div className="bg-muted p-4 rounded-lg text-sm">
                        <div className="font-mono">
                          <div>{"{"}</div>
                          <div className="ml-4">"name": "John Doe",</div>
                          <div className="ml-4">"email": "john@company.com",</div>
                          <div className="ml-4">"password": "password123",</div>
                          <div className="ml-4">"department": "IT"</div>
                          <div>{"}"}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Authorization Header</h4>
                    <div className="bg-muted p-4 rounded-lg text-sm font-mono">
                      Authorization: Bearer {"<your-jwt-token>"}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="devices" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Device Management</CardTitle>
                  <CardDescription>CRUD operations for device management</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h4 className="font-medium mb-2">Get All Devices</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">GET</Badge>
                        <code className="text-sm">/api/devices</code>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Query parameters: <code>page</code>, <code>limit</code>, <code>status</code>, <code>type</code>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Get Device by ID</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">GET</Badge>
                        <code className="text-sm">/api/devices/[id]</code>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Create Device</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">POST</Badge>
                        <code className="text-sm">/api/devices</code>
                      </div>
                      <div className="bg-muted p-4 rounded-lg text-sm">
                        <div className="font-mono">
                          <div>{"{"}</div>
                          <div className="ml-4">"type": "Laptop",</div>
                          <div className="ml-4">"brand": "Dell",</div>
                          <div className="ml-4">"model": "XPS 15",</div>
                          <div className="ml-4">"serialNumber": "XPS-9560-12345",</div>
                          <div className="ml-4">"status": "Available",</div>
                          <div className="ml-4">"specs": {"{"}</div>
                          <div className="ml-8">"processor": "Intel Core i7",</div>
                          <div className="ml-8">"ram": "16GB",</div>
                          <div className="ml-8">"storage": "512GB SSD"</div>
                          <div className="ml-4">{"}"}</div>
                          <div>{"}"}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Update Device</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="destructive">PUT</Badge>
                        <code className="text-sm">/api/devices/[id]</code>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Delete Device</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="destructive">DELETE</Badge>
                        <code className="text-sm">/api/devices/[id]</code>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="employees" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Employee Management</CardTitle>
                  <CardDescription>CRUD operations for employee management</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h4 className="font-medium mb-2">Get All Employees</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">GET</Badge>
                        <code className="text-sm">/api/employees</code>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Query parameters: <code>page</code>, <code>limit</code>, <code>department</code>,{" "}
                        <code>status</code>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Create Employee</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">POST</Badge>
                        <code className="text-sm">/api/employees</code>
                      </div>
                      <div className="bg-muted p-4 rounded-lg text-sm">
                        <div className="font-mono">
                          <div>{"{"}</div>
                          <div className="ml-4">"name": "John Doe",</div>
                          <div className="ml-4">"email": "john.doe@company.com",</div>
                          <div className="ml-4">"department": "Engineering",</div>
                          <div className="ml-4">"position": "Senior Developer",</div>
                          <div className="ml-4">"status": "Active",</div>
                          <div className="ml-4">"joinDate": "2024-01-15"</div>
                          <div>{"}"}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Get Employee Devices</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">GET</Badge>
                        <code className="text-sm">/api/employees/[id]/devices</code>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="assignments" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Device Assignments</CardTitle>
                  <CardDescription>Manage device assignments to employees</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h4 className="font-medium mb-2">Assign Device</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">POST</Badge>
                        <code className="text-sm">/api/assignments</code>
                      </div>
                      <div className="bg-muted p-4 rounded-lg text-sm">
                        <div className="font-mono">
                          <div>{"{"}</div>
                          <div className="ml-4">"deviceId": "device-uuid",</div>
                          <div className="ml-4">"employeeId": "employee-uuid",</div>
                          <div className="ml-4">"assignDate": "2024-01-15",</div>
                          <div className="ml-4">"notes": "New employee onboarding"</div>
                          <div>{"}"}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Surrender Device</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">POST</Badge>
                        <code className="text-sm">/api/assignments/[id]/surrender</code>
                      </div>
                      <div className="bg-muted p-4 rounded-lg text-sm">
                        <div className="font-mono">
                          <div>{"{"}</div>
                          <div className="ml-4">"surrenderDate": "2024-01-15",</div>
                          <div className="ml-4">"condition": "Good",</div>
                          <div className="ml-4">"notes": "Employee resignation"</div>
                          <div>{"}"}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Get Assignment History</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">GET</Badge>
                        <code className="text-sm">/api/assignments/history</code>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="reports" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Reports & Analytics</CardTitle>
                  <CardDescription>Generate various reports and analytics</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h4 className="font-medium mb-2">Device Inventory Report</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">GET</Badge>
                        <code className="text-sm">/api/reports/inventory</code>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Query parameters: <code>format</code> (json, csv, pdf), <code>dateRange</code>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Assignment Report</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">GET</Badge>
                        <code className="text-sm">/api/reports/assignments</code>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Utilization Analytics</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">GET</Badge>
                        <code className="text-sm">/api/reports/utilization</code>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Error Responses</CardTitle>
              <CardDescription>Standard error response format</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-muted p-4 rounded-lg text-sm">
                <div className="font-mono">
                  <div>{"{"}</div>
                  <div className="ml-4">"error": true,</div>
                  <div className="ml-4">"message": "Resource not found",</div>
                  <div className="ml-4">"code": "NOT_FOUND",</div>
                  <div className="ml-4">"statusCode": 404</div>
                  <div>{"}"}</div>
                </div>
              </div>
              <div className="mt-4 space-y-2 text-sm">
                <div>
                  <strong>Common HTTP Status Codes:</strong>
                </div>
                <div className="grid gap-2 text-muted-foreground">
                  <div>
                    • <code>200</code> - Success
                  </div>
                  <div>
                    • <code>201</code> - Created
                  </div>
                  <div>
                    • <code>400</code> - Bad Request
                  </div>
                  <div>
                    • <code>401</code> - Unauthorized
                  </div>
                  <div>
                    • <code>403</code> - Forbidden
                  </div>
                  <div>
                    • <code>404</code> - Not Found
                  </div>
                  <div>
                    • <code>500</code> - Internal Server Error
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  )
}
