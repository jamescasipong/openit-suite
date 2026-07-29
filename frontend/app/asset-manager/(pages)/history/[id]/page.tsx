import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  User,
  Laptop,
  FileText,
  Clock,
  AlertCircle,
} from "lucide-react";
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
import { Separator } from "@/components/ui/separator";
import { getEmployeeDeviceById } from "../actions";
import { retrievePDF } from "@/supabase/storage/retrieve";
import PdfViewerPage from "../../forms/components/PdfViewerPage";
import { PDFViewer } from "@/components/shared/pdf-generator";

interface PageProps {
  params: { id: string };
}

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
    description?: string;
  };
  employee: {
    id: string;
    name: string;
    email?: string;
    department?: {
      id: string;
      name: string;
    };
  };
  assignedByUser?: {
    id: string;
    name: string;
  };
  surrenderedByUser?: {
    id: string;
    name: string;
  };
}

async function getHistoryDetails(id: string): Promise<EmployeeDevice | null> {
  try {
    const historyEntry = await getEmployeeDeviceById(id);
    return historyEntry.data;
  } catch (error) {
    console.error("Failed to fetch history details:", error);
    return null;
  }
}

export default async function HistoryDetailPage({ params }: PageProps) {
  const historyEntry = await getHistoryDetails(params.id);

  if (!historyEntry) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">
        <PageHeader historyEntry={historyEntry} />
        <HistoryDetails historyEntry={historyEntry} />
      </main>
    </div>
  );
}

function PageHeader({ historyEntry }: { historyEntry: EmployeeDevice }) {
  return (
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
              Assignment Details
            </h1>
            <p className="text-muted-foreground">
              {historyEntry?.device?.brand ?? "N/A"}{" "}
              {historyEntry?.device?.model ?? "N/A"} •{" "}
              {historyEntry?.device?.serialNumber ?? "N/A"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant={getStatusBadgeVariant(historyEntry.status)}
            className="text-sm"
          >
            {historyEntry.status}
          </Badge>
        </div>
      </div>
    </section>
  );
}

function HistoryDetails({ historyEntry }: { historyEntry: EmployeeDevice }) {
  return (
    <section className="container py-4 space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <AssignmentInfoCard historyEntry={historyEntry} />
        <DeviceInfoCard historyEntry={historyEntry} />
        <EmployeeInfoCard historyEntry={historyEntry} />
        <StatusTimelineCard historyEntry={historyEntry} />
      </div>

      {historyEntry.status === "Surrendered" && (
        <SurrenderDetailsCard historyEntry={historyEntry} />
      )}

      {(historyEntry.devicePicUrl || historyEntry.pdfUrl) && (
        <AttachmentsCard historyEntry={historyEntry} />
      )}
    </section>
  );
}

function AssignmentInfoCard({
  historyEntry,
}: {
  historyEntry: EmployeeDevice;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          Assignment Information
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Assignment ID</p>
            <p className="font-medium">{historyEntry.id}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Status</p>
            <Badge variant={getStatusBadgeVariant(historyEntry.status)}>
              {historyEntry.status}
            </Badge>
          </div>
          <div>
            <p className="text-muted-foreground">Assigned Date</p>
            <p className="font-medium">
              {format(
                new Date(historyEntry.assignedAt),
                "MMMM dd, yyyy 'at' HH:mm"
              )}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Created Date</p>
            <p className="font-medium">
              {format(
                new Date(historyEntry.createdAt),
                "MMMM dd, yyyy 'at' HH:mm"
              )}
            </p>
          </div>
          {historyEntry.updatedAt && (
            <div>
              <p className="text-muted-foreground">Last Updated</p>
              <p className="font-medium">
                {format(
                  new Date(historyEntry.updatedAt),
                  "MMMM dd, yyyy 'at' HH:mm"
                )}
              </p>
            </div>
          )}
        </div>
        {historyEntry.assignedByUser && (
          <>
            <Separator />
            <div>
              <p className="text-muted-foreground text-sm">Assigned By</p>
              <p className="text-sm mt-1">{historyEntry.assignedByUser.name}</p>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

function DeviceInfoCard({ historyEntry }: { historyEntry: EmployeeDevice }) {
  const device = historyEntry.device;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Laptop className="h-5 w-5" />
          Device Information
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Device Type</p>
            <p className="font-medium capitalize">{device.type}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Serial Number</p>
            <p className="font-medium font-mono">{device.serialNumber}</p>
          </div>
          {device.brand && (
            <div>
              <p className="text-muted-foreground">Brand</p>
              <p className="font-medium">{device.brand}</p>
            </div>
          )}
          {device.model && (
            <div>
              <p className="text-muted-foreground">Model</p>
              <p className="font-medium">{device.model}</p>
            </div>
          )}
        </div>
        {device.description && (
          <>
            <Separator />
            <div>
              <p className="text-muted-foreground text-sm">Description</p>
              <p className="text-sm mt-1">{device.description}</p>
            </div>
          </>
        )}
        <div className="pt-2">
          <Button variant="outline" size="sm" asChild>
            <Link href={`/asset-manager/devices/${device.id}`}>
              View Device Details
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function EmployeeInfoCard({ historyEntry }: { historyEntry: EmployeeDevice }) {
  const employee = historyEntry.employee;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5" />
          Employee Information
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Employee Name</p>
            <p className="font-medium">{employee.name}</p>
          </div>
          {employee.email && (
            <div>
              <p className="text-muted-foreground">Email</p>
              <p className="font-medium">{employee.email}</p>
            </div>
          )}
          {employee.department && (
            <div>
              <p className="text-muted-foreground">Department</p>
              <p className="font-medium">{employee.department.name}</p>
            </div>
          )}
        </div>
        <div className="pt-2">
          <Button variant="outline" size="sm" asChild>
            <Link href={`/asset-manager/employees/${employee.id}`}>
              View Employee Profile
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function StatusTimelineCard({
  historyEntry,
}: {
  historyEntry: EmployeeDevice;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Status Timeline
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
            <div className="flex-1">
              <p className="font-medium text-sm">Device Assigned</p>
              <p className="text-xs text-muted-foreground">
                {format(
                  new Date(historyEntry.assignedAt),
                  "MMMM dd, yyyy 'at' HH:mm"
                )}
              </p>
              {historyEntry.assignedByUser && (
                <p className="text-xs text-muted-foreground">
                  Assigned by: {historyEntry.assignedByUser.name}
                </p>
              )}
            </div>
          </div>

          {historyEntry.status === "Surrendered" &&
            historyEntry.surrenderedAt && (
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-red-500 rounded-full mt-2"></div>
                <div className="flex-1">
                  <p className="font-medium text-sm">Device Surrendered</p>
                  <p className="text-xs text-muted-foreground">
                    {format(
                      new Date(historyEntry.surrenderedAt),
                      "MMMM dd, yyyy 'at' HH:mm"
                    )}
                  </p>
                  {historyEntry.surrenderedByUser && (
                    <p className="text-xs text-muted-foreground">
                      Process by: {historyEntry.surrenderedByUser.name}
                    </p>
                  )}
                </div>
              </div>
            )}
        </div>
      </CardContent>
    </Card>
  );
}

function SurrenderDetailsCard({
  historyEntry,
}: {
  historyEntry: EmployeeDevice;
}) {
  if (historyEntry.status !== "Surrendered") return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertCircle className="h-5 w-5" />
          Surrender Details
        </CardTitle>
        <CardDescription>
          Information about the device surrender process
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          {historyEntry.surrenderedAt && (
            <div>
              <p className="text-muted-foreground">Surrender Date</p>
              <p className="font-medium">
                {format(
                  new Date(historyEntry.surrenderedAt),
                  "MMMM dd, yyyy 'at' HH:mm"
                )}
              </p>
            </div>
          )}
          {historyEntry.surrenderedByUser && (
            <div>
              <p className="text-muted-foreground">Processed By</p>
              <p className="font-medium">
                {historyEntry.surrenderedByUser.name}
              </p>
            </div>
          )}
        </div>
        {historyEntry.reasonForSurrender && (
          <>
            <Separator />
            <div>
              <p className="text-muted-foreground text-sm">
                Reason for Surrender
              </p>
              <p className="text-sm mt-1 p-3 bg-muted rounded-md">
                {historyEntry.reasonForSurrender}
              </p>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

async function AttachmentsCard({
  historyEntry,
}: {
  historyEntry: EmployeeDevice;
}) {
  if (!historyEntry.devicePicUrl && !historyEntry.pdfUrl) {
    return null;
  }

  // Retrieve PDF URL if it exists
  if (historyEntry.pdfUrl) {
    try {
      const pdfResult = await retrievePDF(historyEntry.pdfUrl);
      historyEntry.pdfUrl = pdfResult.url ?? "";
    } catch (error) {
      console.error("Failed to retrieve PDF:", error);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Attachments
        </CardTitle>
        <CardDescription>
          Documents and images related to this assignment
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {historyEntry.devicePicUrl && (
            <div className="border rounded-md p-4">
              <h3 className="text-sm font-medium mb-2">Device Photo</h3>
              <div className="aspect-square bg-muted rounded-md overflow-hidden">
                <img
                  src={historyEntry.devicePicUrl}
                  alt="Assigned device"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="mt-2">
                <Button variant="outline" size="sm" asChild>
                  <a
                    href={historyEntry.devicePicUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View Full Image
                  </a>
                </Button>
              </div>
            </div>
          )}

          {historyEntry.pdfUrl && (
            <div className="border rounded-md p-4">
              <h3 className="text-sm font-medium mb-2">Assignment Document</h3>

              <PDFViewer pdfUrl={historyEntry.pdfUrl} />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function getStatusBadgeVariant(status: string) {
  switch (status.toLowerCase()) {
    case "active":
      return "default";
    case "surrendered":
      return "destructive";
    case "pending":
      return "secondary";
    case "expired":
      return "outline";
    default:
      return "default";
  }
}
