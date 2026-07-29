"use client";
// Devices page, tracking all devices and their assignments
// route: /asset-manager/devices
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Download, Filter, Search, ArrowUpDown } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEffect, useState } from "react";
import { deleteDevice } from "../actions";
import { toast } from "sonner";
import { format } from "date-fns";
import * as XLSX from "xlsx"; // ES Module syntax
import { useRouter, useSearchParams } from "next/navigation";
import useChangeTitle from "@/hooks/changeTitle";

interface DeviceProps {
  devices: any;
}

type SortField = "type" | "brand" | "model" | "serialNumber" | "status" | "assignedTo" | "assignedAt";
type SortDirection = "asc" | "desc";

export default function DeviceMainSection({ devices }: DeviceProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  useChangeTitle("Device Inventory");

  // Initialize state from URL params or use defaults
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || "");
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || "all");
  const [typeFilter, setTypeFilter] = useState(searchParams.get('type') || "all");
  const [filteredDevices, setFilteredDevices] = useState(devices);
  const [sortField, setSortField] = useState<SortField | null>("assignedAt");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  useEffect(() => {
    const params = new URLSearchParams();
    if (searchTerm) params.set('search', searchTerm);
    if (statusFilter !== 'all') params.set('status', statusFilter);
    if (typeFilter !== 'all') params.set('type', typeFilter);
    
    router.replace(`/asset-manager/devices?${params.toString()}`, { scroll: false });
  }, [searchTerm, statusFilter, typeFilter, router]);

  useEffect(() => {
    let updatedDevices = devices?.filter((device: any) => {
      const matchesSearch =
        device?.serialNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        device?.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        device?.model?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (device?.assignedTo?.toLowerCase().includes(searchTerm?.toLowerCase()));

      const matchesStatus =
        statusFilter === "all" ||
        device?.status.toLowerCase() === statusFilter.toLowerCase();
      const matchesType =
        typeFilter === "all" ||
        device?.type.toLowerCase() === typeFilter.toLowerCase();

      return matchesSearch && matchesStatus && matchesType;
    });

    // Apply sorting if sortField is set
    if (sortField) {
      updatedDevices = [...updatedDevices].sort((a, b) => {
        let valueA, valueB;

        switch (sortField) {
          case "assignedTo":
            valueA = a.employee?.name || "";
            valueB = b.employee?.name || "";
            break;
          case "assignedAt":
            valueA = a.assignedAt || "";
            valueB = b.assignedAt || "";
            break;
          case "brand":
            valueA = a.brand;
            valueB = b.brand;
            break;
          case "model":
            valueA = a.model;
            valueB = b.model;
            break;
          default:
            valueA = a[sortField];
            valueB = b[sortField];
        }

        // Handle empty values
        if (!valueA) return 1;
        if (!valueB) return -1;

        if (valueA < valueB) {
          return sortDirection === "asc" ? -1 : 1;
        }
        if (valueA > valueB) {
          return sortDirection === "asc" ? 1 : -1;
        }
        return 0;
      });
    }

    setFilteredDevices(updatedDevices);
  }, [searchTerm, statusFilter, typeFilter, devices, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      // Toggle direction if same field is clicked
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      // Set new field and default to ascending
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const exportToXLSX = () => {
    const deviceData = filteredDevices.map((device: any) => ({
      "Device Type": device?.type,
      "Brand/Model": `${device?.brand} ${device?.model}`,
      "Serial Number": device?.serialNumber,
      Status: device?.status,
      "Assigned To": device?.employee?.name || "-",
      "Assign Date": device?.assignedAt
        ? format(device.assignedAt, "MM/dd/yyyy")
        : "-",
    }));

    const worksheet = XLSX.utils.json_to_sheet(deviceData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
    XLSX.writeFile(workbook, "DeviceInventory.xlsx");
  };

  const handleDeleteDevice = async (deviceId: string) => {
    const confirmed = confirm("Are you sure you want to delete this device?");
    if (confirmed) {
      toast.loading("Deleting device...");
      try {
        await deleteDevice(deviceId);
        toast.dismiss();
        toast.success("Device deleted successfully.");
        setFilteredDevices((prevDevices: any) =>
          prevDevices?.filter((device: any) => device?.id !== deviceId)
        );
      } catch (error) {
        toast.dismiss();
        toast.error("Failed to delete device. Please try again.");
      }
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Device Inventory</CardTitle>
        <CardDescription>
          View and manage all devices in your inventory.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-4 md:flex-row">
            <div className="flex items-center gap-2 md:w-1/3">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by serial, brand, model or employee..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="h-9"
              />
            </div>
            <div className="flex flex-1 items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="h-9 w-[180px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="assigned">Assigned</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="available">Available</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                  <SelectItem value="retired">Retired</SelectItem>
                </SelectContent>
              </Select>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="h-9 w-[180px]">
                  <SelectValue placeholder="Device Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="laptop">Laptop</SelectItem>
                  <SelectItem value="desktop">Desktop</SelectItem>
                  <SelectItem value="monitor">Monitor</SelectItem>
                  <SelectItem value="tablet">Tablet</SelectItem>
                  <SelectItem value="phone">Phone</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={exportToXLSX} variant="outline" size="sm" className="ml-auto">
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
            </div>
          </div>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>No.</TableHead>
                  <TableHead>
                    <Button
                      variant="ghost"
                      onClick={() => handleSort("type")}
                      className={`p-0 hover:bg-transparent ${sortField === 'type' ? 'font-medium' : 'font-normal'}`}
                    >
                      Type
                      <ArrowUpDown className={`ml-2 h-4 w-4 ${sortField === 'type' ? 'opacity-100' : 'opacity-0'}`} />
                      {sortField === 'type' && (
                        <span className="sr-only">
                          {sortDirection === 'asc' ? 'Sorted ascending' : 'Sorted descending'}
                        </span>
                      )}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button
                      variant="ghost"
                      onClick={() => handleSort("brand")}
                      className={`p-0 hover:bg-transparent ${sortField === 'brand' ? 'font-medium' : 'font-normal'}`}
                    >
                      Brand/Model
                      <ArrowUpDown className={`ml-2 h-4 w-4 ${sortField === 'brand' ? 'opacity-100' : 'opacity-0'}`} />
                      {sortField === 'brand' && (
                        <span className="sr-only">
                          {sortDirection === 'asc' ? 'Sorted ascending' : 'Sorted descending'}
                        </span>
                      )}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button
                      variant="ghost"
                      onClick={() => handleSort("serialNumber")}
                      className={`p-0 hover:bg-transparent ${sortField === 'serialNumber' ? 'font-medium' : 'font-normal'}`}
                    >
                      Serial Number
                      <ArrowUpDown className={`ml-2 h-4 w-4 ${sortField === 'serialNumber' ? 'opacity-100' : 'opacity-0'}`} />
                      {sortField === 'serialNumber' && (
                        <span className="sr-only">
                          {sortDirection === 'asc' ? 'Sorted ascending' : 'Sorted descending'}
                        </span>
                      )}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button
                      variant="ghost"
                      onClick={() => handleSort("status")}
                      className={`p-0 hover:bg-transparent ${sortField === 'status' ? 'font-medium' : 'font-normal'}`}
                    >
                      Status
                      <ArrowUpDown className={`ml-2 h-4 w-4 ${sortField === 'status' ? 'opacity-100' : 'opacity-0'}`} />
                      {sortField === 'status' && (
                        <span className="sr-only">
                          {sortDirection === 'asc' ? 'Sorted ascending' : 'Sorted descending'}
                        </span>
                      )}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button
                      variant="ghost"
                      onClick={() => handleSort("assignedTo")}
                      className={`p-0 hover:bg-transparent ${sortField === 'assignedTo' ? 'font-medium' : 'font-normal'}`}
                    >
                      Assigned To
                      <ArrowUpDown className={`ml-2 h-4 w-4 ${sortField === 'assignedTo' ? 'opacity-100' : 'opacity-0'}`} />
                      {sortField === 'assignedTo' && (
                        <span className="sr-only">
                          {sortDirection === 'asc' ? 'Sorted ascending' : 'Sorted descending'}
                        </span>
                      )}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button
                      variant="ghost"
                      onClick={() => handleSort("assignedAt")}
                      className={`p-0 hover:bg-transparent ${sortField === 'assignedAt' ? 'font-medium' : 'font-normal'}`}
                    >
                      Assign Date
                      <ArrowUpDown className={`ml-2 h-4 w-4 ${sortField === 'assignedAt' ? 'opacity-100' : 'opacity-0'}`} />
                      {sortField === 'assignedAt' && (
                        <span className="sr-only">
                          {sortDirection === 'asc' ? 'Sorted ascending' : 'Sorted descending'}
                        </span>
                      )}
                    </Button>
                  </TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDevices?.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={8}
                      className="text-center py-4 text-muted-foreground"
                    >
                      No devices found matching your search criteria.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredDevices?.map((device: any, index: number) => (
                    <TableRow key={device?.id}>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell>{device?.type}</TableCell>
                      <TableCell>
                        {device?.brand} {device?.model}
                      </TableCell>
                      <TableCell>{device?.serialNumber}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                          device?.status === "Assigned"
                            ? "default"
                            : device?.status === "Available"
                            ? "outline"
                            : device?.status === "Pending"
                            ? "secondary"
                            : "destructive"
                          }
                        >
                          {device?.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{device?.employee?.name || "-"}</TableCell>
                      <TableCell>
                        {device?.assignedAt
                          ? format(device.assignedAt, "MM/dd/yyyy")
                          : "-"}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              Actions
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>
                              Device Actions
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>
                              <Link
                                href={`/asset-manager/devices/${device?.id}`}
                                className="flex w-full"
                              >
                                View Details
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Link
                                href={`/asset-manager/devices/${device?.id}/edit`}
                                className="flex w-full"
                              >
                                Edit Device
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Link
                                href={`/asset-manager/devices/${device?.id}/history`}
                                className="flex w-full"
                              >
                                View History
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {device?.status === "Assigned" && (
                              <DropdownMenuItem>
                                <Link
                                  href={`/asset-manager/devices/${device?.id}/surrender`}
                                  className="flex w-full"
                                >
                                  Record Surrender
                                </Link>
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem>
                              <div
                                onClick={() => handleDeleteDevice(device?.id)}
                                className="flex w-full text-red-500 hover:text-white cursor-pointer"
                              >
                                Delete Device
                              </div>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}