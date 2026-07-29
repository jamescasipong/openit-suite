"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Download, FileText, Laptop } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MainNav } from "@/components/shared/main-nav";
import { UserNav } from "@/components/shared/user-nav";
import { PDFViewer } from "@/components/shared/pdf-generator";
import { getDevice } from "../../actions";
import { retrievePDF } from "@/supabase/storage/retrieve";

interface EmployeeDevice {
  id: string;
  employeeId: string;
  deviceId: string;
  assignedAt: Date;
  devicePicUrl?: string;
  createdAt: Date;
  pdfUrl?: string | null;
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

export default function DeviceHistoryPage({
  params,
}: {
  params: { id: string };
}) {
  const [selectedFormId, setSelectedFormId] = useState<string | null>(null);
  const [deviceData, setDeviceData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // In a real app, you would fetch the device and history data based on the ID
  // For now, we'll use the mock data
  useEffect(() => {
    const fetchDeviceData = async () => {
      setLoading(true);
      try {
        // Replace with actual API call
        const device = await getDevice(params.id);

        if (device.error) {
          console.error("Error retrieving device:", device.message);
          return;
        }
        console.log("Device data:", device.data);
        setDeviceData(device.data);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching device data:", error);
        setLoading(false);
      }
    };

    fetchDeviceData();
  }, []);

  const retrievePDFURL = (pdfUrl: string | null) => {
    return retrievePDF(pdfUrl)
      .then((url) => {
        console.log("PDF URL retrieved:", url);
        return url;
      })
      .catch((error) => {
        console.error("Error retrieving PDF URL:", error);
        return null;
      });
  };

  const device = deviceData;
  const history = (deviceData?.employeeDevices as EmployeeDevice[]) ?? [];

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center">
        <h1 className="text-2xl font-bold">Loading...</h1>
      </div>
    );
  }

  if (device == null) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center">
        <h1 className="text-2xl font-bold">Device not found</h1>
        <p className="text-muted-foreground">
          The device you are looking for does not exist.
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
                <Link href={`/asset-manager/devices/${params.id}`}>
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              </Button>
              <div>
                <h1 className="text-3xl font-bold tracking-tight">
                  Device History
                </h1>
                <p className="text-muted-foreground">
                  {device.brand} {device.model} • {device.serialNumber}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" asChild>
                <Link href={`/asset-manager/devices/${params.id}`}>
                  Back to Device
                </Link>
              </Button>
              <Button variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Export History
              </Button>
            </div>
          </div>
        </section>

        <section className="container py-4">
          <Card>
            <CardHeader>
              <CardTitle>Complete History</CardTitle>
              <CardDescription>
                All events related to this device.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Assigned Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Surrendered At</TableHead>
                      <TableHead>Employee</TableHead>
                      {/* <TableHead>Notes</TableHead> */}
                      <TableHead>Form</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {history.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={6}
                          className="text-center py-4 text-muted-foreground"
                        >
                          No history entries found for this device.
                        </TableCell>
                      </TableRow>
                    ) : (
                      history.map((entry) => (
                        <TableRow key={entry.id}>
                          <TableCell>
                            {entry.assignedAt
                              ? new Date(entry.assignedAt).toLocaleString()
                              : "-"}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                entry.status === "Assigned"
                                  ? "default"
                                  : entry.status === "Surrendered"
                                  ? "destructive"
                                  : entry.status === "Maintenance"
                                  ? "secondary"
                                  : "outline"
                              }
                            >
                              {entry.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {entry.surrenderedAt
                              ? new Date(entry.surrenderedAt).toLocaleString()
                              : "-"}
                          </TableCell>
                          <TableCell>
                            {entry.employee ? (
                              <Link
                                href={`/asset-manager/employees/${entry.employee?.id}`}
                                className="underline hover:text-primary"
                              >
                                {entry.employee.name}
                              </Link>
                            ) : (
                              "-"
                            )}
                          </TableCell>
                          {/* <TableCell>{entry.notes}</TableCell> */}
                          <TableCell>
                            {entry ? (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={async () => {
                                  if (
                                    selectedFormId === (entry?.pdfUrl ?? null)
                                  ) {
                                    setSelectedFormId(null);
                                  } else if (entry?.pdfUrl) {
                                    const url = await retrievePDFURL(
                                      entry.pdfUrl
                                    );
                                    setSelectedFormId(url.url);
                                  } else {
                                    setSelectedFormId(null);
                                  }
                                }}
                              >
                                <FileText className="mr-2 h-4 w-4" />
                                {entry.pdfUrl ? "View Form" : "No Form"}
                              </Button>
                            ) : (
                              "-"
                            )}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>

              {selectedFormId && (
                <div className="mt-6">
                  <h3 className="mb-2 text-lg font-medium">Form Preview</h3>
                  <PDFViewer pdfUrl={selectedFormId || ""} height="500px" />
                </div>
              )}
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
}
