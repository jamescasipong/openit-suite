// app/asset-manager/employees/[id]/employee-details-ui.tsx
"use client";

import Link from "next/link";
import { ArrowLeft, Edit, Laptop, Mail, Phone, Plus, User } from "lucide-react";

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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/utils/dateUtils";
import useChangeTitle from "@/hooks/changeTitle";

// Helper to format dates safely


export default function EmployeeDetailsUI({ 
  employee, 
  employeeId 
}: { 
  employee: any;
  employeeId: string;
}) {
    console.log("Employee Details:", employee);

  const displayDate = formatDate(employee.hiredDate || employee.joinDate);
  useChangeTitle(`Employee Details - ${employee.name}`);
  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">
        <section className="container py-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" asChild>
                <Link href="/asset-manager/employees">
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              </Button>
              <div>
                <h1 className="text-3xl font-bold tracking-tight">
                  {employee.name}
                </h1>
                <p className="text-muted-foreground">
                  {employee.position} • {employee.department?.name || employee.department}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" asChild>
                <Link href={`/asset-manager/employees/${employeeId}/history`}>
                  <Laptop className="mr-2 h-4 w-4" />
                  View History Devices
                </Link>
              </Button>
              <Button asChild>
                <Link href={`/asset-manager/employees/${employeeId}/edit`}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit Employee
                </Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="container py-4">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <Card className="md:col-span-1">
              <CardHeader>
                <CardTitle>Employee Information</CardTitle>
                <CardDescription>Contact and personal details</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col items-center mb-6">
                  <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <User className="h-12 w-12 text-primary" />
                  </div>
                  <h2 className="text-xl font-semibold">{employee.name}</h2>
                  <p className="text-sm text-muted-foreground">
                    {employee.position}
                  </p>
                  <Badge
                    className="mt-2"
                    variant={
                      employee.status === "Active" ? "default" : "secondary"
                    }
                  >
                    {employee.status}
                  </Badge>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span>{employee.email || "No email provided"}</span>
                  </div>

                  <Separator />

                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground">
                      Department
                    </h3>
                    <p className="mt-1">{employee.department?.name || employee.department || "Not assigned"}</p>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground">
                      Hire Date
                    </h3>
                    <p className="mt-1">{displayDate}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="md:col-span-2">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Assigned Devices</CardTitle>
                    <CardDescription>
                      Devices currently assigned to this employee
                    </CardDescription>
                  </div>
                  {
                    /* To be implemented: Button to assign new device */
                  }
                  {/* <Button asChild>
                    <Link
                      href={`/asset-manager/employees/${employeeId}/assign-device`}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Assign New Device
                    </Link>
                  </Button> */}
                </div>
              </CardHeader>
              <CardContent>
                {!employee.device || employee.device.length === 0 ? (
                  <div className="text-center py-8">
                    <Laptop className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium">No Devices Assigned</h3>
                    <p className="text-sm text-muted-foreground mt-1 mb-4">
                      This employee doesn't have any devices assigned yet.
                    </p>
                    <Button asChild>
                      <Link
                        href={`/asset-manager/employees/${employeeId}/assign-device`}
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Assign Device
                      </Link>
                    </Button>
                  </div>
                ) : (
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Type</TableHead>
                          <TableHead>Brand/Model</TableHead>
                          <TableHead>Serial Number</TableHead>
                          <TableHead>Assign Date</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {employee.device.map((device: any) => (
                          <TableRow key={device.id}>
                            <TableCell>{device.type}</TableCell>
                            <TableCell>
                              {device.brand} {device.model}
                            </TableCell>
                            <TableCell>
                              <Link
                                href={`/asset-manager/devices/${device.id}`}
                                className="underline hover:text-primary"
                              >
                                {device.serialNumber}
                              </Link>
                            </TableCell>
                            <TableCell>{formatDate(device.assignedAt || device.assignDate)}</TableCell>
                            <TableCell>
                              <Badge variant="default">{device.status}</Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button variant="outline" size="sm" asChild>
                                  <Link
                                    href={`/asset-manager/devices/${device.id}`}
                                  >
                                    View
                                  </Link>
                                </Button>
                                <Button variant="outline" size="sm" asChild>
                                  <Link
                                    href={`/asset-manager/devices/${device.id}/surrender`}
                                  >
                                    Surrender
                                  </Link>
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
{/* 
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Notes</CardTitle>
              <CardDescription>
                Additional information about this employee
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p>{employee.notes || "No notes available."}</p>
            </CardContent>
          </Card> */}
        </section>
      </main>
    </div>
  );
}