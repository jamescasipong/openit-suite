"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Download, Filter, Plus, Search, ArrowUpDown } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { deleteEmployee } from "../actions";
import { exportToXLSX } from "@/lib/exporterXLSX";
import { useRouter, useSearchParams } from "next/navigation";
import useChangeTitle from "@/hooks/changeTitle";

type SortField = "name" | "email" | "department" | "position" | "status" | "hiredDate" | "devices";
type SortDirection = "asc" | "desc";

// Helper to format dates safely
const formatDate = (dateString: string | null | undefined) => {
  if (!dateString) return "N/A";
  try {
    return format(new Date(dateString), "yyyy-MM-dd");
  } catch (error) {
    return dateString;
  }
};

export default function EmployeesUI({
  initialEmployees,
  departmentOptions,
  statusOptions,
}: {
  initialEmployees: any[];
  departmentOptions: string[];
  statusOptions: string[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || "");
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || "all");
  const [departmentFilter, setDepartmentFilter] = useState(searchParams.get('department') || "all");
  const [employees, setEmployees] = useState<any[]>(initialEmployees);
  const [sortField, setSortField] = useState<SortField | null>("devices");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
 
  useChangeTitle("Employees Inventory");

  useEffect(() => {
    const params = new URLSearchParams();
    if (searchTerm) params.set('search', searchTerm);
    if (statusFilter !== 'all') params.set('status', statusFilter);
    if (departmentFilter !== 'all') params.set('department', departmentFilter);
    
    router.replace(`/asset-manager/employees?${params.toString()}`, { scroll: false });
  }, [searchTerm, statusFilter, departmentFilter, router]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const filteredEmployees = [...employees]
    .filter((employee: any) => {
      const matchesSearch =
        (employee?.name?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
        (employee?.email?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
        (employee?.position?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
        (employee?.department?.name?.toLowerCase() || "").includes(searchTerm.toLowerCase());

      const statusVal = employee.employeeStatus?.status || employee.status || "Active";
      const matchesStatus =
        statusFilter === "all" ||
        statusVal.toLowerCase() === statusFilter.toLowerCase();

      const deptVal = employee.department?.name || "";
      const matchesDepartment =
        departmentFilter === "all" ||
        deptVal.toLowerCase() === departmentFilter.toLowerCase();

      return matchesSearch && matchesStatus && matchesDepartment;
    })
    .sort((a, b) => {
      if (!sortField) return 0;

      let valueA, valueB;

      switch (sortField) {
        case "department":
          valueA = a.department?.name || "";
          valueB = b.department?.name || "";
          break;
        case "status":
          valueA = a.employeeStatus?.status || a.status || "Active";
          valueB = b.employeeStatus?.status || b.status || "Active";
          break;
        case "hiredDate":
          valueA = a.hiredDate || "";
          valueB = b.hiredDate || "";
          break;
        case "devices":
          valueA = a.device?.length || 0;
          valueB = b.device?.length || 0;
          break;
        default:
          valueA = a[sortField] || "";
          valueB = b[sortField] || "";
      }

      if (valueA < valueB) {
        return sortDirection === "asc" ? -1 : 1;
      }
      if (valueA > valueB) {
        return sortDirection === "asc" ? 1 : -1;
      }
      return 0;
    });

  const handleDeleteEmployee = async (employeeId: string) => {
    toast.loading("Deleting employee...");

    try {
      await deleteEmployee(employeeId);
      toast.dismiss();
      setEmployees((prev) => prev.filter((employee) => employee.id !== employeeId));
      toast.success("Employee deleted successfully");
    } catch (error) {
      toast.dismiss();
      toast.error("Failed to delete employee");
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">
        <section className="container py-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Employees</h1>
              <p className="text-muted-foreground">
                Manage employees and their device assignments.
              </p>
            </div>
            <div className="flex items-center">
              <Button asChild>
                <Link href="/asset-manager/employees/add">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Employee
                </Link>
              </Button>
            </div>
          </div>
        </section>
        <section className="container py-4">
          <Card>
            <CardHeader>
              <CardTitle>Employee Directory</CardTitle>
              <CardDescription>
                View and manage all employees and their assigned devices.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-4 md:flex-row">
                  <div className="flex items-center gap-2 md:w-1/3">
                    <Search className="h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search by name, email or position..."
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
                        {statusOptions.map((status, index) => (
                          <SelectItem key={index} value={status}>
                            {typeof status === "string"
                              ? status[0]?.toUpperCase() + status.slice(1)
                              : "Invalid Status"}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                      <SelectTrigger className="h-9 w-[180px]">
                        <SelectValue placeholder="Department" />
                      </SelectTrigger>
                      <SelectContent>
                        {departmentOptions.map((dept, index) => (
                          <SelectItem
                            key={index}
                            value={dept === "All Department" ? "all" : dept.toLowerCase()}
                          >
                            {dept}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      onClick={() => {
                        const exportData = filteredEmployees.map((employee: any) => ({
                          Name: employee.name || "N/A",
                          Email: employee.email || "N/A",
                          Department: employee.department?.name || "N/A",
                          Position: employee.position || "N/A",
                          Status: employee.employeeStatus?.status || employee.status || "Active",
                          JoinDate: formatDate(employee.hiredDate),
                          Devices: employee.device?.length || 0,
                        }));
                        exportToXLSX(exportData);
                      }}
                      variant="outline"
                      size="sm"
                      className="ml-auto"
                    >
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
                            onClick={() => handleSort("name")}
                            className={`p-0 hover:bg-transparent ${sortField === 'name' ? 'font-medium' : 'font-normal'}`}
                          >
                            Name
                            <ArrowUpDown className={`ml-2 h-4 w-4 ${sortField === 'name' ? 'opacity-100' : 'opacity-0'}`} />
                            {sortField === 'name' && (
                              <span className="sr-only">
                                {sortDirection === 'asc' ? 'Sorted ascending' : 'Sorted descending'}
                              </span>
                            )}
                          </Button>
                        </TableHead>
                        <TableHead>
                          <Button
                            variant="ghost"
                            onClick={() => handleSort("email")}
                            className={`p-0 hover:bg-transparent ${sortField === 'email' ? 'font-medium' : 'font-normal'}`}
                          >
                            Email
                            <ArrowUpDown className={`ml-2 h-4 w-4 ${sortField === 'email' ? 'opacity-100' : 'opacity-0'}`} />
                            {sortField === 'email' && (
                              <span className="sr-only">
                                {sortDirection === 'asc' ? 'Sorted ascending' : 'Sorted descending'}
                              </span>
                            )}
                          </Button>
                        </TableHead>
                        <TableHead>
                          <Button
                            variant="ghost"
                            onClick={() => handleSort("department")}
                            className={`p-0 hover:bg-transparent ${sortField === 'department' ? 'font-medium' : 'font-normal'}`}
                          >
                            Department
                            <ArrowUpDown className={`ml-2 h-4 w-4 ${sortField === 'department' ? 'opacity-100' : 'opacity-0'}`} />
                            {sortField === 'department' && (
                              <span className="sr-only">
                                {sortDirection === 'asc' ? 'Sorted ascending' : 'Sorted descending'}
                              </span>
                            )}
                          </Button>
                        </TableHead>
                        <TableHead>
                          <Button
                            variant="ghost"
                            onClick={() => handleSort("position")}
                            className={`p-0 hover:bg-transparent ${sortField === 'position' ? 'font-medium' : 'font-normal'}`}
                          >
                            Position
                            <ArrowUpDown className={`ml-2 h-4 w-4 ${sortField === 'position' ? 'opacity-100' : 'opacity-0'}`} />
                            {sortField === 'position' && (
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
                            onClick={() => handleSort("hiredDate")}
                            className={`p-0 hover:bg-transparent ${sortField === 'hiredDate' ? 'font-medium' : 'font-normal'}`}
                          >
                            Join Date
                            <ArrowUpDown className={`ml-2 h-4 w-4 ${sortField === 'hiredDate' ? 'opacity-100' : 'opacity-0'}`} />
                            {sortField === 'hiredDate' && (
                              <span className="sr-only">
                                {sortDirection === 'asc' ? 'Sorted ascending' : 'Sorted descending'}
                              </span>
                            )}
                          </Button>
                        </TableHead>
                        <TableHead>
                          <Button
                            variant="ghost"
                            onClick={() => handleSort("devices")}
                            className={`p-0 hover:bg-transparent ${sortField === 'devices' ? 'font-medium' : 'font-normal'}`}
                          >
                            Devices
                            <ArrowUpDown className={`ml-2 h-4 w-4 ${sortField === 'devices' ? 'opacity-100' : 'opacity-0'}`} />
                            {sortField === 'devices' && (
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
                      {filteredEmployees.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={8}
                            className="text-center py-4 text-muted-foreground"
                          >
                            No employees found matching your search criteria.
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredEmployees.map((employee: any, index: number) => {
                          const currentStatus = employee?.employeeStatus?.status || employee?.status || "Active";
                          return (
                          <TableRow key={employee.id}>
                            <TableCell>{index + 1}</TableCell>
                            <TableCell className="font-medium">
                              {employee?.name ?? "N/A"}
                            </TableCell>
                            <TableCell>{employee.email ?? "N/A"}</TableCell>
                            <TableCell>{employee.department?.name ?? "N/A"}</TableCell>
                            <TableCell>{employee.position ?? "N/A"}</TableCell>
                            <TableCell>
                              <Badge
                                variant={
                                  currentStatus === "Active"
                                    ? "default"
                                    : currentStatus === "Resigned" || currentStatus === "Terminated"
                                    ? "destructive"
                                    : "secondary"
                                }
                              >
                                {currentStatus}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {formatDate(employee.hiredDate)}
                            </TableCell>
                            <TableCell>
                              {employee.device?.length ?? 0}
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
                                    Employee Actions
                                  </DropdownMenuLabel>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem>
                                    <Link
                                      href={`/asset-manager/employees/${employee.id}`}
                                      className="flex w-full"
                                    >
                                      View Details
                                    </Link>
                                  </DropdownMenuItem>
                                  <DropdownMenuItem>
                                    <Link
                                      href={`/asset-manager/employees/${employee.id}/edit`}
                                      className="flex w-full"
                                    >
                                      Edit Employee
                                    </Link>
                                  </DropdownMenuItem>

                                  <DropdownMenuItem>
                                    <Link
                                      href={`/asset-manager/employees/${employee.id}/history`}
                                      className="flex w-full"
                                    >
                                      History & Devices
                                    </Link>
                                  </DropdownMenuItem>
                                  
                                  <DropdownMenuSeparator />
                                  {currentStatus !== "Active" && (
                                    <DropdownMenuItem>
                                      <Link
                                        href={`/asset-manager/employees/${employee.id}/reactivate`}
                                        className="flex w-full"
                                      >
                                        Reactivate Employee
                                      </Link>
                                    </DropdownMenuItem>
                                  )}

                                  <DropdownMenuItem>
                                    <p
                                      onClick={() => handleDeleteEmployee(employee.id)}
                                      className="flex w-full text-red-700 hover:cursor-pointer"
                                    >
                                      Delete Employee
                                    </p>
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
}