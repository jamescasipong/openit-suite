"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { exportToXLSX } from "@/lib/exporterXLSX";
import { format } from "date-fns";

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

interface ExportButtonProps {
  filteredHistory: EmployeeDevice[];
}

export default function ExportButton({ filteredHistory }: ExportButtonProps) {
  const handleExport = () => {
    exportToXLSX(
      filteredHistory,
      (data: EmployeeDevice[]) =>
        data.map((entry) => ({
          Date: entry.assignedAt
            ? format(new Date(entry.assignedAt), "MM/dd/yyyy")
            : "-",
          Action: entry.status,
          "Device Type": entry.device?.type || "-",
          "Serial Number": entry.device?.serialNumber || "-",
          Employee: entry.employee?.name || "-",
          Department: entry.employee?.department?.name || "-",
          "Assigned At": entry.assignedAt
            ? format(new Date(entry.assignedAt), "MM/dd/yyyy HH:mm")
            : "-",
          "Surrendered At": entry.surrenderedAt
            ? format(new Date(entry.surrenderedAt), "MM/dd/yyyy HH:mm")
            : "-",
          "Surrender Reason": entry.reasonForSurrender || "-",
        })),
      "Device History"
    );
  };

  return (
    <div className="flex items-center space-x-2">
      <Button onClick={handleExport} variant="outline" size="sm">
        <Download className="mr-2 h-4 w-4" />
        Export
      </Button>
      <Button>
        <Download className="mr-2 h-4 w-4" />
        Download All
      </Button>
    </div>
  );
}
