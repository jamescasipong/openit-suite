import Link from "next/link";
import { ArrowLeft, User } from "lucide-react";
import { format } from "date-fns";
import { notFound } from "next/navigation";


import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getEmployeeDeviceById } from "../../actions";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface EmployeeDevice {
  id: string;
  employeeId: string;
  deviceId: string;
  assignedAt: Date;
  devicePicUrl?: string;
  createdAt: Date;
  pdfUrl?: string;
  updatedAt?: Date;
  assignedBy: string;
  tenantId: string;
  status: string;
  surrenderedBy?: string;
  reasonForSurrender?: string;
  surrenderedAt?: Date;
  device: {
    id: string;
    type: string;
    serialNumber: string;
    brand?: string;
    model?: string;
  };
  employee: {
    id: string;
    name: string;
    department?: {
      id: string;
      name: string;
    };
  };
}

// Format dates for display
const formatDate = (date: Date | undefined) => {
  return date ? format(new Date(date), "MMM dd, yyyy") : "N/A";
};

export default async function EmployeeDevicesPage({
  params,
}: {
  params: { id: string };
}) {
  const response = await getEmployeeDeviceById(params.id);

  if (response.error) {
    // You might want to create an error page or handle this differently
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="max-w-md w-full p-4">
          <Alert variant="default">
            <AlertTitle>Employee Record</AlertTitle>
            <AlertDescription>
              No history found for this employee ID. Reason is that it must not have a previous device.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  if (!response.data || !Array.isArray(response.data) || response.data.length === 0) {
    return (
      <div className="flex min-h-screen flex-col">
        <main className="flex-1 container py-8">
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <h1 className="text-2xl font-bold">Employee Devices Not Found</h1>
              <p className="text-muted-foreground mt-2">
                No employee device records were found.
              </p>
              <Button asChild className="mt-4">
                <Link href="/asset-manager/history">Back to History</Link>
              </Button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const employeeDevices: EmployeeDevice[] = response.data;
  const primaryDevice = employeeDevices[0];

  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">
        <section className="container py-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" asChild>
                <Link href="/asset-manager/history">
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              </Button>
              <div>
                <h1 className="text-3xl font-bold tracking-tight">
                  {employeeDevices.length === 1
                    ? "Device Assignment"
                    : "Device Assignments"}
                </h1>
                <p className="text-muted-foreground">
                  {employeeDevices.length === 1
                    ? `${primaryDevice?.device?.brand || ""} ${primaryDevice.device.model || ""
                    } • ${primaryDevice.device.serialNumber}`
                    : `${employeeDevices.length} devices assigned`}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" asChild>
                <Link
                  href={`/asset-manager/employees/${primaryDevice.employee.id}`}
                >
                  <User className="mr-2 h-4 w-4" />
                  View Employee
                </Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="container py-4">
          <Card>
            <CardHeader>
              <CardTitle>Employee Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Employee Name
                    </p>
                    <p className="font-medium">{primaryDevice.employee.name}</p>
                  </div>
                  {primaryDevice.employee.department && (
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Department
                      </p>
                      <p className="font-medium">
                        {primaryDevice.employee.department.name}
                      </p>
                    </div>
                  )}
                </div>
                <Button variant="outline" className="w-full" asChild>
                  <Link
                    href={`/asset-manager/employees/${primaryDevice.employee.id}`}
                  >
                    View Employee Profile
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="container py-4">
          <Card>
            <CardHeader>
              <CardTitle>Employee Device History</CardTitle>
              <CardDescription>
                {employeeDevices.length} device
                {employeeDevices.length !== 1 ? "s" : ""} assigned to this
                employee
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {employeeDevices.map((employeeDevice) => (
                  <div
                    key={employeeDevice.id}
                    className="border rounded-lg p-4"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold">
                        {employeeDevice.device.brand}{" "}
                        {employeeDevice.device.model}
                      </h3>
                      <Badge
                        className={`${employeeDevice.status === "Assigned"
                          ? "bg-green-100 text-green-800"
                          : employeeDevice.status === "Pending"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-red-100 text-red-800"
                          }`}
                      >
                        {employeeDevice.status}
                      </Badge>

                    </div>

                    <div className="grid gap-6 md:grid-cols-2">
                      <div>
                        <h4 className="font-medium mb-3">Device Information</h4>
                        <div className="space-y-2">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm text-muted-foreground">
                                Type
                              </p>
                              <p className="font-medium">
                                {employeeDevice.device.type}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">
                                Serial Number
                              </p>
                              <p className="font-medium">
                                {employeeDevice.device.serialNumber}
                              </p>
                            </div>
                            {employeeDevice.device.brand && (
                              <div>
                                <p className="text-sm text-muted-foreground">
                                  Brand
                                </p>
                                <p className="font-medium">
                                  {employeeDevice.device.brand}
                                </p>
                              </div>
                            )}
                            {employeeDevice.device.model && (
                              <div>
                                <p className="text-sm text-muted-foreground">
                                  Model
                                </p>
                                <p className="font-medium">
                                  {employeeDevice.device.model}
                                </p>
                              </div>
                            )}
                          </div>
                          <Button variant="outline" size="sm" asChild>
                            <Link
                              href={`/asset-manager/devices/${employeeDevice.device.id}`}
                            >
                              View Device Details
                            </Link>
                          </Button>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-medium mb-3">Assignment Details</h4>
                        <div className="space-y-2">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm text-muted-foreground">
                                Assigned On
                              </p>
                              <p className="font-medium">
                                {formatDate(employeeDevice.assignedAt)}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">
                                Status
                              </p>
                              <Badge
                                className={`${employeeDevice.status === "Assigned"
                                    ? "bg-green-100 text-green-800"
                                    : employeeDevice.status === "Pending"
                                      ? "bg-yellow-100 text-yellow-800"
                                      : "bg-red-100 text-red-800"
                                  }`}
                              >
                                {employeeDevice.status}
                              </Badge>

                            </div>
                            {employeeDevice.surrenderedAt && (
                              <>
                                <div>
                                  <p className="text-sm text-muted-foreground">
                                    Surrendered On
                                  </p>
                                  <p className="font-medium">
                                    {formatDate(employeeDevice.surrenderedAt)}
                                  </p>
                                </div>
                                {employeeDevice.reasonForSurrender && (
                                  <div className="col-span-2">
                                    <p className="text-sm text-muted-foreground">
                                      Reason for Surrender
                                    </p>
                                    <p className="font-medium">
                                      {employeeDevice.reasonForSurrender}
                                    </p>
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {employeeDevice.devicePicUrl && (
                      <div className="mt-4">
                        <h4 className="font-medium mb-3">Device Photo</h4>
                        <div className="flex justify-center">
                          <img
                            src={employeeDevice.devicePicUrl}
                            alt="Assigned device"
                            className="max-h-64 rounded-md"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
}
