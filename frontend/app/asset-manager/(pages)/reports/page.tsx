"use client";
// Report generation page for IT asset management
// This page allows users to generate and download reports based on various parameters
// route: /asset-manager/reports
import type React from "react";
import { useState } from "react";
import { BarChart3, Download, FileText, Laptop, PieChart } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { format as formatDNS } from "date-fns";
import * as XLSX from "xlsx"; // ES Module syntax
import { getDevices } from "../devices/actions";
import { employeeDevice } from "../history/actions";
import useChangeTitle from "@/hooks/changeTitle";
export default function ReportsPage() {
  const [reportType, setReportType] = useState("device-inventory");
  const [dateRange, setDateRange] = useState("last-30-days");
  const [format, setFormat] = useState("excel");
  const [devices, setDevices] = useState<any[]>([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  useChangeTitle("Generate Reports");

  console.log("Date Range:", dateRange);
  console.log("startDate:", startDate);
  console.log("endDate:", endDate);

  const handleGenerateReport = async (e: React.FormEvent) => {
    e.preventDefault();

    if (reportType === "device-inventory") {
      const device = (await getDevices()) as any;

      console.log("Device Inventory:", device);

      exportToXLSX(device);
    } 
    
    else if (reportType === "employee-assignments") {
      let device = (await getDevices()) as any;

      if (dateRange === "last-30-days") {
        device = device.filter((device: any) => {
          const assignedDate = new Date(device.assignedAt);
          const today = new Date();
          const last30Days = new Date(today.setDate(today.getDate() - 30));
          return assignedDate >= last30Days;
        });
      }

      if (dateRange === "last-90-days") {
        device = device.filter((device: any) => {
          const assignedDate =
            new Date(device.assignedAt);
          const today = new Date();
          const last90Days = new Date(today.setDate(today.getDate() - 90));
          return assignedDate >= last90Days;
        }
        );
      }

      if (dateRange === "last-year") {
        device = device.filter((device: any) => {
          const assignedDate = new Date(device.assignedAt);
          const today = new Date();
          const lastYear = new Date(today.setFullYear(today.getFullYear() - 1));
          return assignedDate >= lastYear;
        }
        );
      }


      if (dateRange === "custom") {
        device = device.filter((device: any) => {
          const assignedDate = new Date(device.assignedAt);

          console.log("Assigned Date:", assignedDate);

          const start = new Date(startDate);
          const end = new Date(endDate);
          return assignedDate >= start && assignedDate <= end;
        });
      }

      exportToXLSX(device, (a: any) =>
        a.map((device: any) => ({
          "Employee Name": device?.employee?.name || "-",
          "Device Type": device?.type,
          "Brand/Model": `${device?.brand} ${device?.model}`,
          "Serial Number": device?.serialNumber,
          Status: device?.status,
          "Assigned At": device?.assignedAt
            ? formatDNS(device.assignedAt, "MM/dd/yyyy")
            : "-",
        }))
      );
    } else if (reportType === "device-history") {
      let employeeDevices = (await employeeDevice()) as any;

      console.log("Device History:", employeeDevices);

      if (dateRange === "last-30-days") {
        employeeDevices = employeeDevices.filter((device: any) => {
          const assignedDate = new Date(device.assignedAt);
          const today = new Date();
          const last30Days = new Date(today.setDate(today.getDate() - 30));
          return assignedDate >= last30Days;
        });
      }

      if (dateRange === "last-90-days") {
        employeeDevices = employeeDevices.filter((device: any) => {
          const assignedDate = new Date(device.assignedAt);
          const today = new Date();
          const last90Days = new Date(today.setDate(today.getDate() - 90));
          return assignedDate >= last90Days;
        });
      }

      if (dateRange === "last-year") {
        employeeDevices = employeeDevices.filter((device: any) => {
          const assignedDate = new Date(device.assignedAt);
          const today = new Date();
          const lastYear = new Date(today.setFullYear(today.getFullYear() - 1));
          return assignedDate >= lastYear;
        });
      }

      if (dateRange === "custom") {
        employeeDevices = employeeDevices.filter((device: any) => {
          const assignedDate = new Date(device.assignedAt);
          const start = new Date(startDate);
          const end = new Date(endDate);
          return assignedDate >= start && assignedDate <= end;
        });
      }

    } else if (reportType === "surrendered-devices") {
    } else if (reportType === "device-utilization") {
    }
    // In a real application, this would generate and download the report
    console.log({
      reportType,
      dateRange,
      format,
    });
  };

  const exportToXLSX = (devices: any, callback?: any) => {
    const deviceData = callback
      ? callback(devices)
      : devices.map((device: any) => ({
          "Device Type": device?.type,
          "Brand/Model": `${device?.brand} ${device?.model}`,
          "Serial Number": device?.serialNumber,
          Status: device?.status,
          "Assigned To": device?.employee?.name || "-",
          "Assign Date": device?.assignedAt
            ? formatDNS(device.assignedAt, "MM/dd/yyyy")
            : "-",
        }));

    const worksheet = XLSX.utils.json_to_sheet(deviceData);

    // Create a new workbook and append the worksheet
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

    // Export to Excel file
    XLSX.writeFile(workbook, "DeviceInventory.xlsx");
  };

  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">
        <section className="container py-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Reports</h1>
              <p className="text-muted-foreground">
                Generate and download reports for your IT asset inventory.
              </p>
            </div>
          </div>
        </section>
        <section className="container py-4">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Generate Report</CardTitle>
                <CardDescription>
                  Select report type and parameters to generate a custom report.
                </CardDescription>
              </CardHeader>
              <form onSubmit={handleGenerateReport}>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label>Report Type</Label>
                    <RadioGroup
                      value={reportType}
                      onValueChange={setReportType}
                      className="flex flex-col space-y-1"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem
                          value="device-inventory"
                          id="device-inventory"
                        />
                        <Label htmlFor="device-inventory">
                          Device Inventory
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem
                          value="employee-assignments"
                          id="employee-assignments"
                        />
                        <Label htmlFor="employee-assignments">
                          Employee Device Assignments
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem
                          value="device-history"
                          id="device-history"
                        />
                        <Label htmlFor="device-history">Device History</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem
                          value="surrendered-devices"
                          id="surrendered-devices"
                        />
                        <Label htmlFor="surrendered-devices">
                          Surrendered Devices
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>

                  <div className="space-y-2">
                    <Label>Date Range</Label>
                    <RadioGroup
                      value={dateRange}
                      onValueChange={setDateRange}
                      className="flex flex-col space-y-1"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="all-time" id="all-time" />
                        <Label htmlFor="all-time">All Time</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem
                          value="last-30-days"
                          id="last-30-days"
                        />
                        <Label htmlFor="last-30-days">Last 30 Days</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem
                          value="last-90-days"
                          id="last-90-days"
                        />
                        <Label htmlFor="last-90-days">Last 90 Days</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="last-year" id="last-year" />
                        <Label htmlFor="last-year">Last Year</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="custom" id="custom" />
                        <Label htmlFor="custom">Custom</Label>
                      </div>
                    </RadioGroup>
                  </div>

                  {dateRange === "custom" && (
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="start-date">Start Date</Label>
                        <Input
                          id="start-date"
                          type="date"
                          value={startDate}
                          onChange={(e) => setStartDate(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="end-date">End Date</Label>
                        <Input
                          id="end-date"
                          type="date"
                          value={endDate}
                          onChange={(e) => setEndDate(e.target.value)}
                        />
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label>Additional Options</Label>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <Checkbox id="include-inactive" />
                        <Label htmlFor="include-inactive">
                          Include inactive employees
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox id="include-retired" />
                        <Label htmlFor="include-retired">
                          Include retired devices
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox id="detailed" defaultChecked />
                        <Label htmlFor="detailed">
                          Include detailed information
                        </Label>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Format</Label>
                    <Select value={format} onValueChange={setFormat}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select format" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="excel">Excel (.xlsx)</SelectItem>
                        <SelectItem value="csv">CSV</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button type="submit" className="w-full">
                    <Download className="mr-2 h-4 w-4" />
                    Generate Report
                  </Button>
                </CardFooter>
              </form>
            </Card>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Saved Reports</CardTitle>
                  <CardDescription>
                    Quick access to commonly used reports.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <FileText className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">
                          Monthly Device Inventory
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Excel • Generated on Apr 1, 2025
                        </p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <FileText className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">
                          Employee Assignment Summary
                        </p>
                        <p className="text-xs text-muted-foreground">
                          PDF • Generated on Mar 15, 2025
                        </p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <FileText className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">
                          Q1 Device Utilization
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Excel • Generated on Mar 31, 2025
                        </p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <FileText className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">
                          Device Surrender Report
                        </p>
                        <p className="text-xs text-muted-foreground">
                          CSV • Generated on Feb 28, 2025
                        </p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Report Templates</CardTitle>
                  <CardDescription>
                    Save time with pre-configured report templates.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Tabs defaultValue="inventory">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="inventory">Inventory</TabsTrigger>
                      <TabsTrigger value="employees">Employees</TabsTrigger>
                    </TabsList>
                    <TabsContent value="inventory" className="space-y-4 pt-4">
                      <div className="flex items-center space-x-2">
                        <BarChart3 className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <Button
                            variant="link"
                            className="h-auto p-0 text-sm font-medium"
                          >
                            Device Status Summary
                          </Button>
                          <p className="text-xs text-muted-foreground">
                            Overview of all device statuses
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <PieChart className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <Button
                            variant="link"
                            className="h-auto p-0 text-sm font-medium"
                          >
                            Device Type Distribution
                          </Button>
                          <p className="text-xs text-muted-foreground">
                            Breakdown by device types
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <BarChart3 className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <Button
                            variant="link"
                            className="h-auto p-0 text-sm font-medium"
                          >
                            Device Age Report
                          </Button>
                          <p className="text-xs text-muted-foreground">
                            Age analysis of all devices
                          </p>
                        </div>
                      </div>
                    </TabsContent>
                    <TabsContent value="employees" className="space-y-4 pt-4">
                      <div className="flex items-center space-x-2">
                        <BarChart3 className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <Button
                            variant="link"
                            className="h-auto p-0 text-sm font-medium"
                          >
                            Department Device Allocation
                          </Button>
                          <p className="text-xs text-muted-foreground">
                            Devices by department
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <PieChart className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <Button
                            variant="link"
                            className="h-auto p-0 text-sm font-medium"
                          >
                            Employee Device Count
                          </Button>
                          <p className="text-xs text-muted-foreground">
                            Number of devices per employee
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <BarChart3 className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <Button
                            variant="link"
                            className="h-auto p-0 text-sm font-medium"
                          >
                            Recent Onboarding Report
                          </Button>
                          <p className="text-xs text-muted-foreground">
                            Devices assigned to new employees
                          </p>
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
