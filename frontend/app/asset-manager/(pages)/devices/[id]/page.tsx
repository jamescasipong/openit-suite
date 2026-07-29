import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Edit,
  FileText,
  History,
  Laptop,
  User,
} from "lucide-react";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { MainNav } from "@/components/shared/main-nav";
import { UserNav } from "@/components/shared/user-nav";
import { PDFViewer } from "@/components/shared/pdf-generator";
import { retrieveEmployeeDeviceByDevice } from "../actions";
import { retrievePDF } from "@/supabase/storage/retrieve";
import useChangeTitle from "@/hooks/changeTitle";

interface DeviceDetailsPageProps {
  params: {
    id: string;
  };
}

export default async function DeviceDetailsPage({ params }: DeviceDetailsPageProps) {
  // Fetch data on the server
  const res = await retrieveEmployeeDeviceByDevice(params.id);

  const response = res?.data;
  console.log("Device Details Response:", response);

  const device = response?.device;
  const employee = response?.employee;
  const signFormSession = response?.SignFormSession;

  let pdfUrl: string | null = null;
  if (signFormSession?.signed) {
    const pdfResponse = await retrievePDF(response.pdfUrl);
    pdfUrl = pdfResponse.url;
  }

  if (!device) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center">
        <h1 className="text-2xl font-bold">Device not found</h1>
        <p className="text-muted-foreground">
          The device you are looking for does not exist. The reason you're seeing this is either the device doesn't have assigned device or it doesn't have previous owner.
        </p>
        <Button asChild className="mt-4">
          <Link href="/asset-manager/devices">Back to Devices</Link>
        </Button>
      </div>
    );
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
                <h1 className="text-3xl font-bold tracking-tight">
                  {device.brand} {device.model}
                </h1>
                <p className="text-muted-foreground">
                  {device.type} • Serial: {device.serialNumber}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" asChild>
                <Link href={`/asset-manager/devices/${params.id}/history`}>
                  <History className="mr-2 h-4 w-4" />
                  View History
                </Link>
              </Button>
              <Button asChild>
                <Link href={`/asset-manager/devices/${params.id}/edit`}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit Device
                </Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="container py-4">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Device Information</CardTitle>
                <CardDescription>
                  Detailed information about this device.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground">
                      Status
                    </h3>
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
                    <h3 className="text-sm font-medium text-muted-foreground">
                      Type
                    </h3>
                    <p className="mt-1">{device.type}</p>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground">
                      Brand
                    </h3>
                    <p className="mt-1">{device.brand ?? "-"}</p>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground">
                      Model
                    </h3>
                    <p className="mt-1">{device.model}</p>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground">
                      Serial Number
                    </h3>
                    <p className="mt-1">{device.serialNumber}</p>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground">
                      Purchase Date
                    </h3>
                    <p className="mt-1">{device.purchaseDate ?? "-"}</p>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground">
                      Warranty Expiry
                    </h3>
                    <p className="mt-1">{device.warrantyExpiryDate ?? "-"}</p>
                  </div>
                </div>

                <Separator className="my-6" />

                <h3 className="mb-4 text-lg font-medium">Specifications</h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground">
                      Processor
                    </h3>
                    <p className="mt-1">{device.processor ?? "-"}</p>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground">
                      RAM
                    </h3>
                    <p className="mt-1">{device.ram ?? "-"}</p>
                  </div>
                </div>

                <Separator className="my-6" />

                <h3 className="mb-4 text-lg font-medium">Notes</h3>
                <p className="text-sm">{device.notes}</p>
              </CardContent>
            </Card>

            <div className="flex flex-col gap-6">
              {device.status === "Assigned" && employee && (
                <Card>
                  <CardHeader>
                    <CardTitle>Assignment Information</CardTitle>
                    <CardDescription>
                      Current assignment details.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-4 mb-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                        <User className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-medium">
                          {employee.name}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {employee.position}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <h3 className="text-sm font-medium text-muted-foreground">
                          Department
                        </h3>
                        <p className="mt-1">{employee.department?.name}</p>
                      </div>

                      <div>
                        <h3 className="text-sm font-medium text-muted-foreground">
                          Email
                        </h3>
                        <p className="mt-1">{employee.email}</p>
                      </div>

                      <div>
                        <h3 className="text-sm font-medium text-muted-foreground">
                          Assign Date
                        </h3>
                        <p className="mt-1">{device.assignedAt ? format(device.assignedAt, "MM/dd/yyyy") : "-"}</p>
                      </div>

                      <div>
                        <h3 className="text-sm font-medium text-muted-foreground">
                          Form Status
                        </h3>
                        <div className="mt-1">
                          <Badge
                            variant={
                              signFormSession?.signed ? "default" : "destructive"
                            }
                          >
                            {signFormSession?.signed ? "Signed" : "Pending Signature"}
                          </Badge>
                        </div>
                      </div>

                      {signFormSession?.signed && pdfUrl && (
                        <div className="pt-2">
                          <Button
                            variant="outline"
                            className="w-full"
                            asChild
                          >
                            <Link 
                              href={pdfUrl} 
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <FileText className="mr-2 h-4 w-4" />
                              View Signed Form
                            </Link>
                          </Button>
                        </div>
                      )}
                    </div>

                    <div className="mt-4 flex flex-col gap-2">
                      <Button variant="outline" asChild className="w-full">
                        <Link
                          href={`/asset-manager/employees/${employee.id}`}
                        >
                          <User className="mr-2 h-4 w-4" />
                          View Employee
                        </Link>
                      </Button>
                      <Button variant="outline" asChild className="w-full">
                        <Link
                          href={`/asset-manager/devices/${params.id}/surrender`}
                        >
                          Record Surrender
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {device.status === "Available" && (
                <Card>
                  <CardHeader>
                    <CardTitle>Device Available</CardTitle>
                    <CardDescription>
                      This device is not currently assigned.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-center py-6">
                      <div className="flex flex-col items-center text-center">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                          <Calendar className="h-6 w-6 text-primary" />
                        </div>
                        <h3 className="mt-2 font-medium">
                          Ready for Assignment
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          This device can be assigned to an employee.
                        </p>
                      </div>
                    </div>
                    <Button asChild className="w-full">
                      <Link href={`/asset-manager/devices/${params.id}/assign`}>
                        <User className="mr-2 h-4 w-4" />
                        Assign Device
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                  <CardDescription>
                    Common actions for this device.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col gap-2">
                    <Button
                      variant="outline"
                      asChild
                      className="w-full justify-start"
                    >
                      <Link href={`/asset-manager/devices/${params.id}/edit`}>
                        <Edit className="mr-2 h-4 w-4" />
                        Edit Device
                      </Link>
                    </Button>
                    <Button
                      variant="outline"
                      asChild
                      className="w-full justify-start"
                    >
                      <Link
                        href={`/asset-manager/devices/${params.id}/history`}
                      >
                        <History className="mr-2 h-4 w-4" />
                        View History
                      </Link>
                    </Button>
                    {device.status === "Available" ? (
                      <Button
                        variant="outline"
                        asChild
                        className="w-full justify-start"
                      >
                        <Link
                          href={`/asset-manager/devices/${params.id}/assign`}
                        >
                          <User className="mr-2 h-4 w-4" />
                          Assign Device
                        </Link>
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        asChild
                        className="w-full justify-start"
                      >
                        <Link
                          href={`/asset-manager/devices/${params.id}/surrender`}
                        >
                          Record Surrender
                        </Link>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}