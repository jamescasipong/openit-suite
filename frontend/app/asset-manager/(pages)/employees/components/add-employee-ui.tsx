"use client";
// Add Employee page, allowing the addition of new employees
 // route: /asset-manager/employees/add
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format, parseISO } from "date-fns";
import { Save } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

// Import the actions, but rename the createEmployee to avoid naming conflicts
import { createEmployee as createEmployeeAction } from "../actions";
import useChangeTitle from "@/hooks/changeTitle";

export interface Employees {
  name: string;
  departmentId: string;
  position: string;
  hiredDate: string;
  employeeStatusId: string;
  email?: string | null;
}

export default function AddEmployeeUI({ departments, employeeStatuses }: any) {
  console.log("Departments:", departments);
  console.log("Employee Statuses:", employeeStatuses);
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [departmentsList, setDepartmentsList] = useState(departments);
  const [employeeStatusesList, setEmployeeStatusesList] = useState(employeeStatuses);
  const [employees, setEmployees] = useState([
    {
      name: "",
      departmentId: "",
      position: "",
      hiredDate: "",
      employeeStatusId: "",
      email: "",
    },
  ]);

  useChangeTitle("Add Employee");
  

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    index: number
  ) => {
    const { name, value } = e.target;
    setEmployees((prev) => {
      const updatedDevices = [...prev];
      if (name === "hiredDate" && value) {
        // Store date as ISO string
        const date = new Date(value);
        if (!isNaN(date.getTime())) {
          updatedDevices[index] = {
            ...updatedDevices[index],
            [name]: value, // Store as input value format for simplicity
          };
        }
      } else {
        updatedDevices[index] = { ...updatedDevices[index], [name]: value };
      }
      return updatedDevices;
    });
  };

  const handleSelectChange = (name: string, value: string, index: number) => {
    setEmployees((prev) => {
      const updatedDevices = [...prev];
      updatedDevices[index] = { ...updatedDevices[index], [name]: value };
      return updatedDevices;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const toastId = toast.loading("Adding employees...", {
      description: "Please wait while we add the employees.",
    });

    try {
      // Format dates before sending
      const formattedDevices: Employees[] = employees.map((device) => {
        // Create a new object to avoid mutation
        
        const formattedDevice = { ...device, email: device.email === "" ? null : device.email };

        // Only format if there's a date
        if (formattedDevice.hiredDate) {
          try {
            // Ensure hiredDate is in ISO format for the backend
            const dateObj = new Date(formattedDevice.hiredDate);
            formattedDevice.hiredDate = dateObj.toISOString();
          } catch (err) {
            console.error("Date parsing error:", err);
          }
        }

        return formattedDevice;
      });

      // Call the action with the properly formatted data
      const result = await createEmployeeAction(formattedDevices);

      toast.dismiss(toastId);
      toast.success("Employees Added", {
        description: "The employees have been successfully added.",
      });

      // Redirect to the employees list after a short delay
      setTimeout(() => {
        router.push("/asset-manager/employees");
      }, 500);
    } catch (error: any) {
      toast.dismiss(toastId);
      console.error("Error creating employee:", error);

      toast.error("Failed to add employees", {
        description:
          error?.message ||
          "There was an error adding the employees. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddDevice = () => {
    setEmployees((prev) => [
      ...prev,
      {
        name: "",
        departmentId: "",
        position: "",
        hiredDate: "",
        employeeStatusId: "",
        email: "",
      },
    ]);
  };

  const handleRemoveDevice = (index: number) => {
    if (employees.length === 1) return; // Keep at least one form
    setEmployees((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <CardContent>
      <form noValidate onSubmit={handleSubmit} className="space-y-6">
        {employees.map((device, index) => (
          <div
            key={`device-${index}`}
            className="grid grid-cols-1 gap-4 md:grid-cols-2 rounded-md border p-4 relative"
          >
            {employees.length > 1 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute top-2 right-2 h-8 w-8 p-0"
                onClick={() => handleRemoveDevice(index)}
              >
                ✕
              </Button>
            )}
            <div className="space-y-2">
              <Label htmlFor={`name-${index}`}>Full Name</Label>
              <Input
                id={`name-${index}`}
                name="name"
                value={device.name}
                onChange={(e) => handleChange(e, index)}
                placeholder="Enter employee's full name"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`email-${index}`}>Email</Label>
              <Input
                id={`email-${index}`}
                name="email"
                type="email"
                value={device.email}
                onChange={(e) => handleChange(e, index)}
                placeholder="Enter employee's email address"
                
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`department-${index}`}>Department</Label>
              <Select
                value={device.departmentId}
                onValueChange={(value) =>
                  handleSelectChange("departmentId", value, index)
                }
                required
              >
                <SelectTrigger id={`department-${index}`}>
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  {departmentsList.map((department: any) => (
                    <SelectItem key={department.id} value={department.id}>
                      {department.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor={`position-${index}`}>Position</Label>
              <Input
                id={`position-${index}`}
                name="position"
                value={device.position}
                onChange={(e) => handleChange(e, index)}
                placeholder="Enter employee's position"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`hiredDate-${index}`}>Hired Date</Label>
              <Input
                id={`hiredDate-${index}`}
                name="hiredDate"
                type="date"
                value={device.hiredDate}
                onChange={(e) => handleChange(e, index)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`status-${index}`}>Status</Label>
              <Select
                value={device.employeeStatusId}
                onValueChange={(value) =>
                  handleSelectChange("employeeStatusId", value, index)
                }
                required
              >
                <SelectTrigger id={`status-${index}`}>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {employeeStatusesList?.map((status: any) => (
                    <SelectItem key={status.id} value={status.id}>
                      {status.status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        ))}
        <Button
          onClick={handleAddDevice}
          type="button"
          variant="outline"
          className="w-full"
        >
          Add Employee
        </Button>
        <div className="flex justify-end gap-2">
          <Button variant="outline" type="button" asChild>
            <Link href="/asset-manager/employees">Cancel</Link>
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              "Saving..."
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save {employees.length > 1 ? "Employees" : "Employee"}
              </>
            )}
          </Button>
        </div>
      </form>
    </CardContent>
  );
}
