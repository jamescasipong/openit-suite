// app/signature-status/page.tsx
import { Metadata } from "next"
import Link from "next/link"
import { 
  Laptop, FileText, CheckCircle, Clock, AlertCircle, 
  Eye, Download, Search, Filter, RefreshCw 
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { SignatureDetails } from "../data"
import { DeviceDetails } from "../data"
import { PDFViewer } from "../data"
import { getSignatureData } from "../data"

export const metadata: Metadata = {
  title: "Device Signature Status",
  description: "Track the status of device accountability signatures",
}

// Helper function to render status badge based on signature status
function StatusBadge({ status }) {
  if (status === "signed") {
    return <Badge className="bg-green-500"><CheckCircle className="w-4 h-4 mr-1" /> Signed</Badge>
  } else if (status === "pending") {
    return <Badge className="bg-yellow-500"><Clock className="w-4 h-4 mr-1" /> Pending</Badge>
  } else if (status === "expired") {
    return <Badge className="bg-red-500"><AlertCircle className="w-4 h-4 mr-1" /> Expired</Badge>
  } else {
    return <Badge className="bg-slate-500">Unknown</Badge>
  }
}

// Server component that fetches data
export default async function SignatureStatusPage() {
  // Fetch data server-side
  const signatures = await getSignatureData();
  
  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1">
        <section className="container py-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Device Signature Status</h1>
              <p className="text-muted-foreground">
                Track and manage device accountability forms
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" asChild>
                <Link href="/signatures/new">
                  <FileText className="w-4 h-4 mr-2" />
                  New Signature Request
                </Link>
              </Button>
              <form action="/api/signatures/refresh" method="POST">
                <Button type="submit" variant="outline">
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Refresh Data
                </Button>
              </form>
            </div>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>Signature Tracker</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-4 justify-between">
                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="search"
                      placeholder="Search signatures..."
                      className="pl-8"
                      name="search"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Select defaultValue="all" name="status">
                      <SelectTrigger className="w-32 sm:w-40">
                        <SelectValue placeholder="Filter by status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Statuses</SelectItem>
                        <SelectItem value="signed">Signed</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="expired">Expired</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button variant="outline">
                      <Filter className="h-4 w-4 mr-2" />
                      Filter
                    </Button>
                  </div>
                </div>
                
                <Tabs defaultValue="all" className="w-full">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="all">All Signatures</TabsTrigger>
                    <TabsTrigger value="recent">Recent Activity</TabsTrigger>
                    <TabsTrigger value="attention">Needs Attention</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="all" className="mt-6">
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Form ID</TableHead>
                            <TableHead>Employee</TableHead>
                            <TableHead>Device</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Device Info</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {signatures.map((item) => (
                            <TableRow key={item.id}>
                              <TableCell className="font-medium">{item.formId}</TableCell>
                              <TableCell>{item.employee.name}</TableCell>
                              <TableCell>
                                <div className="flex items-center">
                                  <Laptop className="h-4 w-4 mr-2" />
                                  {item.device.name}
                                </div>
                              </TableCell>
                              <TableCell>
                                <StatusBadge status={item.status} />
                              </TableCell>
                              <TableCell>{new Date(item.date).toLocaleDateString()}</TableCell>
                              <TableCell>
                                <Dialog>
                                  <DialogTrigger asChild>
                                    <Button variant="outline" size="sm">
                                      <Eye className="h-4 w-4 mr-1" /> View
                                    </Button>
                                  </DialogTrigger>
                                  <DialogContent className="max-w-xl">
                                    <DialogHeader>
                                      <DialogTitle>Device Details</DialogTitle>
                                    </DialogHeader>
                                    <DeviceDetails device={item.device} />
                                  </DialogContent>
                                </Dialog>
                              </TableCell>
                              <TableCell>
                                <div className="flex gap-2">
                                  <Dialog>
                                    <DialogTrigger asChild>
                                      <Button variant="outline" size="sm">
                                        <FileText className="h-4 w-4 mr-1" /> View PDF
                                      </Button>
                                    </DialogTrigger>
                                    <DialogContent className="max-w-4xl h-5/6">
                                      <DialogHeader>
                                        <DialogTitle>Document Preview</DialogTitle>
                                      </DialogHeader>
                                      <div className="h-full">
                                        <PDFViewer pdfUrl={item.pdfUrl} />
                                      </div>
                                    </DialogContent>
                                  </Dialog>
                                  <Button variant="outline" size="sm" asChild>
                                    <a href={item.pdfUrl} download>
                                      <Download className="h-4 w-4 mr-1" /> Download
                                    </a>
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="recent" className="mt-6">
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Form ID</TableHead>
                            <TableHead>Employee</TableHead>
                            <TableHead>Device</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {signatures
                            .filter(item => {
                              const itemDate = new Date(item.date);
                              const oneWeekAgo = new Date();
                              oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
                              return itemDate >= oneWeekAgo;
                            })
                            .map((item) => (
                              <TableRow key={item.id}>
                                <TableCell className="font-medium">{item.formId}</TableCell>
                                <TableCell>{item.employee.name}</TableCell>
                                <TableCell>
                                  <div className="flex items-center">
                                    <Laptop className="h-4 w-4 mr-2" />
                                    {item.device.name}
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <StatusBadge status={item.status} />
                                </TableCell>
                                <TableCell>{new Date(item.date).toLocaleDateString()}</TableCell>
                                <TableCell>
                                  <div className="flex gap-2">
                                    <Dialog>
                                      <DialogTrigger asChild>
                                        <Button variant="outline" size="sm">
                                          <FileText className="h-4 w-4 mr-1" /> View PDF
                                        </Button>
                                      </DialogTrigger>
                                      <DialogContent className="max-w-4xl h-5/6">
                                        <DialogHeader>
                                          <DialogTitle>Document Preview</DialogTitle>
                                        </DialogHeader>
                                        <div className="h-full">
                                          <PDFViewer pdfUrl={item.pdfUrl} />
                                        </div>
                                      </DialogContent>
                                    </Dialog>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                        </TableBody>
                      </Table>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="attention" className="mt-6">
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Form ID</TableHead>
                            <TableHead>Employee</TableHead>
                            <TableHead>Device</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Issue</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {signatures
                            .filter(item => item.status === "pending" || item.status === "expired")
                            .map((item) => (
                              <TableRow key={item.id}>
                                <TableCell className="font-medium">{item.formId}</TableCell>
                                <TableCell>{item.employee.name}</TableCell>
                                <TableCell>
                                  <div className="flex items-center">
                                    <Laptop className="h-4 w-4 mr-2" />
                                    {item.device.name}
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <StatusBadge status={item.status} />
                                </TableCell>
                                <TableCell>
                                  {item.status === "pending" ? "Awaiting signature" : "Form expired"}
                                </TableCell>
                                <TableCell>
                                  <Button variant="outline" size="sm" asChild>
                                    <Link href={`/signatures/remind/${item.id}`}>
                                      Send Reminder
                                    </Link>
                                  </Button>
                                </TableCell>
                              </TableRow>
                            ))}
                        </TableBody>
                      </Table>
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            </CardContent>
            <CardFooter className="flex justify-between border-t p-4">
              <div className="text-sm text-muted-foreground">
                Showing {signatures.length} signatures
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" disabled>Previous</Button>
                <Button variant="outline" size="sm" disabled>Next</Button>
              </div>
            </CardFooter>
          </Card>
        </section>
      </main>
    </div>
  );
}