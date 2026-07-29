"use client";
import React, { Suspense } from "react";
import Link from "next/link";
import { Download, Filter, Search, Eye, ArrowUpDown } from "lucide-react";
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
import { employeeDevice } from "./actions";
import { format } from "date-fns";
import HistoryFilters from "./components/HistoryFilters";
import ExportButton from "./components/ExportButton";
import DeleteHistoryButton from "./components/DeleteHistoryButton";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import Loading from "./loading";

type SortField = "assignedAt" | "status" | "type" | "serialNumber" | "employeeName" | "department";
type SortDirection = "asc" | "desc";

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

function HistoryPageContent() {
  const searchParams = useSearchParams();
  const searchTerm = searchParams.get("search") || "";
  const actionFilter = searchParams.get("action") || "all";
  const deviceTypeFilter = searchParams.get("type") || "all";
  const departmentFilter = searchParams.get("department") || "all";
  const sortField = (searchParams.get("sort") as SortField) || "assignedAt";
  const sortDirection = (searchParams.get("direction") as SortDirection) || "desc";

  const { data: historyEntries, isLoading } = useQuery({
    queryKey: ["historyEntries"],
    queryFn: async () => {
      return await employeeDevice();
    },
    staleTime: 5 * 60 * 1000, // cache for 5 minutes
  });

  if (isLoading) {
    return <Loading />;
  }

  if (!historyEntries) {
    return (
      <div className="flex min-h-screen flex-col">
        <main className="flex-1">
          <PageHeader />
          <section className="container py-4">
            <Card className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80">
              <CardHeader>
                <CardTitle>Activity Log</CardTitle>
                <CardDescription>
                  Complete history of device assignments, surrenders, and maintenance.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  Failed to load history data. Please try again.
                </div>
              </CardContent>
            </Card>
          </section>
        </main>
      </div>
    );
  }

  // Filter and sort data on client side
  const filteredHistory = historyEntries
    .filter((entry: any) => {
      const matchesSearch =
        (entry?.device?.serialNumber
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase())) ||
        (entry?.employee?.name
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()));

      const matchesAction =
        actionFilter === "all" ||
        entry.status?.toLowerCase() === actionFilter.toLowerCase();

      const matchesDeviceType =
        deviceTypeFilter === "all" ||
        entry.device?.type?.toLowerCase() === deviceTypeFilter.toLowerCase();

      const matchesDepartment =
        departmentFilter === "all" ||
        entry.employee?.department?.name?.toLowerCase() === departmentFilter.toLowerCase();

      return matchesSearch && matchesAction && matchesDeviceType && matchesDepartment;
    })
    .sort((a: any, b: any) => {
      let valueA, valueB;

      switch (sortField) {
        case "assignedAt":
          valueA = a.assignedAt;
          valueB = b.assignedAt;
          break;
        case "status":
          valueA = a.status;
          valueB = b.status;
          break;
        case "type":
          valueA = a.device?.type || "";
          valueB = b.device?.type || "";
          break;
        case "serialNumber":
          valueA = a.device?.serialNumber || "";
          valueB = b.device?.serialNumber || "";
          break;
        case "employeeName":
          valueA = a.employee?.name || "";
          valueB = b.employee?.name || "";
          break;
        case "department":
          valueA = a.employee?.department?.name || "";
          valueB = b.employee?.department?.name || "";
          break;
        default:
          return 0;
      }

      if (valueA < valueB) {
        return sortDirection === "asc" ? -1 : 1;
      }
      if (valueA > valueB) {
        return sortDirection === "asc" ? 1 : -1;
      }
      return 0;
    });

  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">
        <PageHeader />
        <HistoryContent
          searchTerm={searchTerm}
          actionFilter={actionFilter}
          deviceTypeFilter={deviceTypeFilter}
          departmentFilter={departmentFilter}
          filteredHistory={filteredHistory}
          sortField={sortField}
          sortDirection={sortDirection}
        />
      </main>
    </div>
  );
}

export default function HistoryPage() {
  return (
    <Suspense fallback={<Loading />}>
      <HistoryPageContent />
    </Suspense>
  );
}

function PageHeader() {
  return (
    <section className="container py-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Device History</h1>
          <p className="text-muted-foreground">
            Complete history of all device assignments and status changes.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" asChild className="border-slate-800 hover:bg-slate-800/50">
            <Link href="/reports">Generate Report</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

interface HistoryContentProps {
  searchTerm: string;
  actionFilter: string;
  deviceTypeFilter: string;
  departmentFilter: string;
  filteredHistory: EmployeeDevice[];
  sortField: SortField;
  sortDirection: SortDirection;
}

function HistoryContent({
  searchTerm,
  actionFilter,
  deviceTypeFilter,
  departmentFilter,
  filteredHistory,
  sortField,
  sortDirection,
}: HistoryContentProps) {
  const getStatusBadgeVariant = (status: string) => {
    switch (status.toLowerCase()) {
      case "assigned":
        return "default" as const;
      case "surrendered":
        return "destructive" as const;
      case "maintenance":
        return "secondary" as const;
      case "pending":
        return "outline" as const;
      default:
        return "outline" as const;
    }
  };

  return (
    <section className="container py-4">
      <Card className="bg-card text-card-foreground border border-border">
        <CardHeader>
          <CardTitle>Activity Log</CardTitle>
          <CardDescription className="text-muted-foreground">
            Complete history of device assignments, surrenders, and maintenance.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-4 md:flex-row">
              <HistoryFilters
                searchTerm={searchTerm}
                actionFilter={actionFilter}
                deviceTypeFilter={deviceTypeFilter}
                departmentFilter={departmentFilter}
              />
              <ExportButton filteredHistory={filteredHistory} />
            </div>
            <HistoryTable
              filteredHistory={filteredHistory}
              getStatusBadgeVariant={getStatusBadgeVariant}
              sortField={sortField}
              sortDirection={sortDirection}
            />
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

interface HistoryTableProps {
  filteredHistory: EmployeeDevice[];
  getStatusBadgeVariant: (status: string) => "default" | "destructive" | "secondary" | "outline";
  sortField: SortField;
  sortDirection: SortDirection;
}

function HistoryTable({
  filteredHistory,
  getStatusBadgeVariant,
  sortField,
  sortDirection,
}: HistoryTableProps) {
  const getSortHref = (field: SortField) => {
    const params = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
    if (sortField === field) {
      params.set('direction', sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      params.set('sort', field);
      params.set('direction', 'asc');
    }
    return `?${params.toString()}`;
  };

  return (
    <div className="rounded-md border border-border">
      <Table>
        <TableHeader className="border-border bg-muted/40">
          <TableRow className="border-border hover:bg-muted/60">
            <TableHead className="text-muted-foreground">No.</TableHead>
            <TableHead className="text-muted-foreground">
              <Link href={getSortHref("assignedAt")} className="flex items-center hover:text-primary">
                Date
                <ArrowUpDown className={`ml-2 h-4 w-4 ${sortField === 'assignedAt' ? 'opacity-100' : 'opacity-0'}`} />
              </Link>
            </TableHead>
            <TableHead className="text-muted-foreground">
              <Link href={getSortHref("status")} className="flex items-center hover:text-primary">
                Action
                <ArrowUpDown className={`ml-2 h-4 w-4 ${sortField === 'status' ? 'opacity-100' : 'opacity-0'}`} />
              </Link>
            </TableHead>
            <TableHead className="text-slate-400">
              <Link href={getSortHref("type")} className="flex items-center hover:text-orange-400">
                Device Type
                <ArrowUpDown className={`ml-2 h-4 w-4 ${sortField === 'type' ? 'opacity-100' : 'opacity-0'}`} />
              </Link>
            </TableHead>
            <TableHead className="text-slate-400">
              <Link href={getSortHref("serialNumber")} className="flex items-center hover:text-orange-400">
                Serial Number
                <ArrowUpDown className={`ml-2 h-4 w-4 ${sortField === 'serialNumber' ? 'opacity-100' : 'opacity-0'}`} />
              </Link>
            </TableHead>
            <TableHead className="text-slate-400">
              <Link href={getSortHref("employeeName")} className="flex items-center hover:text-orange-400">
                Employee
                <ArrowUpDown className={`ml-2 h-4 w-4 ${sortField === 'employeeName' ? 'opacity-100' : 'opacity-0'}`} />
              </Link>
            </TableHead>
            <TableHead className="text-slate-400">
              <Link href={getSortHref("department")} className="flex items-center hover:text-orange-400">
                Department
                <ArrowUpDown className={`ml-2 h-4 w-4 ${sortField === 'department' ? 'opacity-100' : 'opacity-0'}`} />
              </Link>
            </TableHead>
            <TableHead className="text-slate-400">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredHistory.length === 0 ? (
            <TableRow className="border-border hover:bg-muted/20">
              <TableCell
                colSpan={8}
                className="text-center py-8 text-muted-foreground"
              >
                No history entries found matching your search criteria.
              </TableCell>
            </TableRow>
          ) : (
            filteredHistory.map((entry, index: number) => (
              <TableRow key={entry.id} className="border-border hover:bg-muted/30">
                <TableCell className="text-muted-foreground">
                  {index + 1}
                </TableCell>
                <TableCell className="text-foreground">
                  {entry.assignedAt
                    ? format(new Date(entry.assignedAt), "MM/dd/yyyy")
                    : "-"}
                </TableCell>
                <TableCell>
                  <Badge variant={getStatusBadgeVariant(entry.status)}>
                    {entry.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-slate-300">{entry.device?.type || "-"}</TableCell>
                <TableCell>
                  <Link
                    href={`/asset-manager/devices/${entry.device?.id}/history`}
                    className="underline text-orange-400 hover:text-orange-300"
                  >
                    {entry.device?.serialNumber || "-"}
                  </Link>
                </TableCell>
                <TableCell className="text-slate-300">{entry.employee?.name || "-"}</TableCell>
                <TableCell className="text-slate-300">{entry.employee?.department?.name || "-"}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" asChild className="hover:bg-slate-800/50 hover:text-white">
                      <Link href={`/asset-manager/history/${entry.id}`}>
                        <Eye className="h-4 w-4 mr-1" />
                        View Details
                      </Link>
                    </Button>
                    <DeleteHistoryButton entryId={entry.id} />
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}