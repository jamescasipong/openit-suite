"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import { ArrowLeft, Loader2, Save } from "lucide-react";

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
import { toast } from "sonner";
import { updateEmployee } from "../actions";
import useChangeTitle from "@/hooks/changeTitle";

export default function EmployeeEditForm({
  employee,
  departments,
  employeeStatuses,
}: {
  employee: any;
  departments: any;
  employeeStatuses: any;
}) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [buttonDisabled, setButtonDisabled] = useState(true);

  console.log(employeeStatuses);
  console.log(employee);

  useChangeTitle("Edit Employee");
  
  // Format the date safely - ONLY get the date part, no time component
  const formatDate = (date: string | Date | null | undefined) => {
    try {
      if (!date) return "";

      // If it's already just a YYYY-MM-DD string, return it as is
      if (typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return date;
      }

      // Handle different date formats, but only return the date part
      if (typeof date === "string") {
        // Extract just the date part if it has a time component
        if (date.includes("T")) {
          return date.split("T")[0];
        }
        return format(parseISO(date), "yyyy-MM-dd");
      } else if (date instanceof Date) {
        return format(date, "yyyy-MM-dd");
      }
      return "";
    } catch (error) {
      console.error("Error formatting date:", error);
      return "";
    }
  };

  // Initialize form with either hiredDate or joinDate depending on what's available
  const [formData, setFormData] = useState({
    name: employee.name || "",
    email: employee.email || "",
    departmentId: employee.departmentId,
    position: employee.position || "",
    employeeStatusId: employee.employeeStatusId || "",
    hiredDate: formatDate(employee.hiredDate), // Use hiredDate with fallback to joinDate, format to YYYY-MM-DD
  });

  const originalData = {
    name: employee.name || "",
    email: employee.email || "",
    departmentId: employee.departmentId,
    position: employee.position || "",
    employeeStatusId: employee.employeeStatusId || "",
    hiredDate: formatDate(employee.hiredDate),
  }

  console.log("Original Data:", originalData);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  useEffect(() => {
    const isFormDataEqual = JSON.stringify(formData) === JSON.stringify(originalData);
    setButtonDisabled(isFormDataEqual);

  }, [formData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Send just the plain YYYY-MM-DD date format, let actions.ts handle the formatting
      console.log("Submitting form data:", formData);
      await updateEmployee(employee.id, formData);
      router.push(`/asset-manager/employees/${employee.id}`);

      toast.success("Employee updated successfully!", {
        description: "The employee's information has been updated.",
      });
    } catch (error: any) {
      console.error("Error updating employee:", error);

      // More detailed error toast
      let errorMessage = "Failed to update employee. Please try again.";

      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (typeof error.message === "string") {
        errorMessage = error.message;
      }

      toast.error(errorMessage, {
        description: "There was an issue updating the employee's information.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <form onSubmit={handleSubmit}>
        <CardHeader>
          <div className="flex items-center gap-2 mb-4">
            <Button variant="outline" size="icon" asChild>
              <Link href={`/asset-manager/employees/${employee.id}`}>
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <CardTitle>Employee Information</CardTitle>
          </div>
          <CardDescription>
            Update the details of this employee.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter employee's full name"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter employee's email address"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="department">Department</Label>
                <Select
                  value={formData.departmentId}
                  onValueChange={(value) =>
                    handleSelectChange("departmentId", value)
                  }
                  required
                >
                  <SelectTrigger id="department">
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((department: any) => (
                      <SelectItem key={department.id} value={department.id}>
                        {department.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="position">Position</Label>
                <Input
                  id="position"
                  name="position"
                  value={formData.position}
                  onChange={handleChange}
                  placeholder="Enter employee's position"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={formData.employeeStatusId}
                  onValueChange={(value) =>
                    handleSelectChange("employeeStatusId", value)
                  }
                  required
                >
                  <SelectTrigger id="status">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {employeeStatuses.map((status: any) => (
                      <SelectItem key={status.id} value={status.id}>
                        {status?.status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="hiredDate">Hire Date</Label>
                <Input
                  id="hiredDate"
                  name="hiredDate"
                  type="date"
                  value={formData.hiredDate}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex justify-end gap-2">
          <Button variant="outline" type="button" asChild>
            <Link href={`/asset-manager/employees/${employee.id}`}>Cancel</Link>
          </Button>
          <Button type="submit" disabled={buttonDisabled ? buttonDisabled : isSubmitting}>
            {isSubmitting ? (
              <><Loader2 className="animate-spin" />Please wait</>
              
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Update Employee
              </>
            )}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
