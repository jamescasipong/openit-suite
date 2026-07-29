"use client";
// AssignForm.tsx
// route: /asset-manager/devices/assign
import type React from "react";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, Laptop, Download, QrCode, Loader2, X, Plus } from "lucide-react";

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
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CheckCircle2 } from "lucide-react";
import { createSignForm } from "../actions";
import { toast } from "sonner";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { generateQRCode } from "../../../../../utils/qrCodeUtil";

interface Device {
  id: number;
  type: string;
  brand: string;
  model: string;
  serialNumber: string;
  employeeDevices: any[];
}

interface Department {
  name: string;
}

interface Employee {
  id: number;
  name: string;
  email: string;
  department: Department;
  position: string;
  employeeDevices: any[];
}

interface Assignment {
  device: Device;
  employee: Employee;
  notes: string;
}

interface AssignFormProps {
  availableDevices: Device[];
  employees: Employee[];
}

export default function AssignForm({
  availableDevices,
  employees,
}: AssignFormProps) {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [currentDevice, setCurrentDevice] = useState<Device | null>(null);
  const [currentEmployee, setCurrentEmployee] = useState<Employee | null>(null);
  const [currentNotes, setCurrentNotes] = useState("");
  const [sendSignatureRequest, setSendSignatureRequest] = useState(true);
  const [includeTerms, setIncludeTerms] = useState(true);
  const [success, setSuccess] = useState(false);
  const [generatedLinks, setGeneratedLinks] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [qrCodeDataUrls, setQrCodeDataUrls] = useState<string[]>([]);

  const [devicePopoverOpen, setDevicePopoverOpen] = useState(false);
  const [employeePopoverOpen, setEmployeePopoverOpen] = useState(false);

  

  const addAssignment = () => {
    if (!currentDevice || !currentEmployee) {
      toast.error("Please select both a device and an employee");
      return;
    }

    // Check if this device is already assigned in this batch
    if (assignments.some(a => a.device.id === currentDevice.id)) {
      toast.warning("This device is already in the assignment list");
      return;
    }

    setAssignments([...assignments, {
      device: currentDevice,
      employee: currentEmployee,
      notes: currentNotes
    }]);

    // Reset current selections
    setCurrentDevice(null);
    setCurrentEmployee(null);
    setCurrentNotes("");
  };

  const removeAssignment = (index: number) => {
    setAssignments(assignments.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (assignments.length === 0) {
      toast.error("Please add at least one assignment");
      return;
    }

    toast.loading(`Creating ${assignments.length} assignments...`);
    setIsLoading(true);

    try {
      const results = await Promise.all(
        assignments.map(assignment => 
          createSignForm({
            deviceId: assignment.device.id.toString(),
            employeeId: assignment.employee.id.toString(),
            notes: assignment.notes
          })
        )
      );

      const failed = results.filter(r => r.error);
      if (failed.length > 0) {
        for (let failure of failed){
          console.log(failure.message);
        } 
        throw new Error(`${failed.length} assignments failed`);
      }

      toast.dismiss();
      toast.success(`Successfully created ${assignments.length} assignments!`);

      if (sendSignatureRequest) {
        const links = results.map(r => 
          `${window.location.origin}/asset-manager/signature/${r.data.id}`
        );
        setGeneratedLinks(links);

        // Generate QR codes for all links
        const qrCodes = await Promise.all(
          links.map(link => generateQRCode(link))
        );
        setQrCodeDataUrls(qrCodes.filter(url => url !== null) as string[]);
      }

      setSuccess(true);
    } catch (error) {
      toast.dismiss();
      toast.error("Error creating assignments: " + (error as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex min-h-screen flex-col">
        <main className="flex-1">
          <section className="container py-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" asChild>
                  <Link href="/asset-manager/devices">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Devices
                  </Link>
                </Button>
              </div>
            </div>
          </section>
          <section className="container py-4">
            <Card className="max-w-4xl mx-auto">
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="h-6 w-6 text-green-500" />
                  <CardTitle>Assignments Created Successfully</CardTitle>
                </div>
                <CardDescription>
                  {assignments.length} device assignments have been processed.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <Alert>
                  <AlertTitle>Signature Requests Sent</AlertTitle>
                  <AlertDescription>
                    Emails have been sent to employees with links to sign their
                    accountability forms.
                  </AlertDescription>
                </Alert>

                <div className="space-y-4">
                  <h3 className="font-medium">Created Assignments</h3>
                  <div className="border rounded-md divide-y">
                    {assignments.map((assignment, index) => (
                      <div key={index} className="p-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <h4 className="font-medium">Device Details</h4>
                            <p>{assignment.device.type} - {assignment.device.brand} {assignment.device.model}</p>
                            <p className="text-sm text-muted-foreground">Serial: {assignment.device.serialNumber}</p>
                          </div>
                          <div>
                            <h4 className="font-medium">Assigned To</h4>
                            <p>{assignment.employee?.name || "Unnamed Employee"}</p>
                            <p className="text-sm text-muted-foreground">
                              {assignment.employee?.department?.name || "No Department"} • {assignment.employee?.position || "Staff"}
                            </p>
                          </div>
                        </div>
                        {assignment.notes && (
                          <div className="mt-2">
                            <p className="text-sm font-medium">Notes:</p>
                            <p className="text-sm text-muted-foreground">{assignment.notes}</p>
                          </div>
                        )}
                        {generatedLinks[index] && (
                          <div className="mt-3 pt-3 border-t">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-sm font-medium">Signature Link</p>
                                <div className="flex gap-2 mt-1">
                                  <Input
                                    value={generatedLinks[index]}
                                    readOnly
                                    className="flex-1 text-sm h-8"
                                  />
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                      navigator.clipboard.writeText(generatedLinks[index]);
                                      toast.success("Link copied to clipboard");
                                    }}
                                  >
                                    Copy
                                  </Button>
                                </div>
                              </div>
                              {qrCodeDataUrls[index] && (
                                <div className="flex flex-col items-center">
                                  <img
                                    src={qrCodeDataUrls[index]}
                                    alt="QR Code"
                                    className="w-16 h-16"
                                  />
                                  <p className="text-xs text-muted-foreground">Scan to sign</p>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" asChild>
                  <Link href="/asset-manager/devices">Return to Devices</Link>
                </Button>
                <Button asChild>
                  <Link href="/">Go to Dashboard</Link>
                </Button>
              </CardFooter>
            </Card>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">
        <section className="container py-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" asChild>
                <Link href="/asset-manager/devices">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Devices
                </Link>
              </Button>
            </div>
          </div>
          <div className="flex flex-col gap-2 mt-4">
            <h1 className="text-3xl font-bold tracking-tight">Batch Assign Devices</h1>
            <p className="text-muted-foreground">
              Assign multiple devices to multiple employees in one operation
            </p>
          </div>
        </section>
        <section className="container py-4">
          <Card className="max-w-4xl mx-auto">
            <form onSubmit={handleSubmit}>
              <CardHeader>
                <CardTitle>Batch Assignment Form</CardTitle>
                <CardDescription>
                  Create multiple device assignments in a single operation
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-6 pt-4">
                  <div className="space-y-4">
                    <h3 className="font-medium">Add New Assignment</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label>Device</Label>
                        <Popover open={devicePopoverOpen} onOpenChange={setDevicePopoverOpen}>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className="w-full justify-between"
                              disabled={availableDevices.length === 0}
                            >
                              {currentDevice
                                ? `${currentDevice.type} - ${currentDevice.brand} ${currentDevice.model}`
                                : "Select device"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-[400px] p-0">
                            <Command>
                              <CommandInput placeholder="Search devices..." />
                              <CommandList>
                                <CommandEmpty>No devices found.</CommandEmpty>
                                <CommandGroup>
                                  {availableDevices
                                    // Filter out devices already assigned
                                    .filter(device =>
                                      !assignments.some(a => a.device.id === device.id)
                                    )
                                    // Sort devices: pending ones first
                                    .sort((a, b) => {
                                      const aPending = a.employeeDevices.some(d => d.status === "Pending");
                                      const bPending = b.employeeDevices.some(d => d.status === "Pending");
                                      return Number(bPending) - Number(aPending); // true > false
                                    })
                                    .map(device => {
                                      const hasPending = device.employeeDevices.some(d => d.status === "Pending");
                                      return (
                                        <CommandItem
                                          disabled={hasPending}
                                          key={device.id}
                                          onSelect={() => {
                                            setCurrentDevice(device);
                                            setDevicePopoverOpen(false);
                                          }}
                                        >
                                          <div className={`flex flex-col`}>
                                            <span>
                                              {device.type} - {device.brand} {device.model} ({device.serialNumber})
                                            </span>
                                            {hasPending && (
                                              <span className="text-xs text-muted-foreground">
                                                Pending assignment
                                              </span>
                                            )}
                                            
                                          </div>
                                        </CommandItem>
                                      );
                                    })}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                      </div>

                      <div className="space-y-2">
                        <Label>Employee</Label>
                        <Popover open={employeePopoverOpen} onOpenChange={setEmployeePopoverOpen}>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className="w-full justify-between"
                              disabled={!employees || employees.length === 0}
                            >
                              {currentEmployee
                                ? `${currentEmployee.name || "Unnamed"} (${currentEmployee.department?.name || "No Dept"})`
                                : "Select employee"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-[400px] p-0">
                            <Command>
                              <CommandInput placeholder="Search employees..." />
                              <CommandList>
                                <CommandEmpty>No employees found.</CommandEmpty>
                                <CommandGroup>
                                  {(employees || [])
                                    .filter((employee) => employee != null)
                                    .sort((a, b) => {
                                      const aPending = a?.employeeDevices?.some(dev => dev?.status === "Pending") || false;
                                      const bPending = b?.employeeDevices?.some(dev => dev?.status === "Pending") || false;
                                      return Number(bPending) - Number(aPending);
                                    })
                                    .map(employee => {
                                      const hasPending = employee?.employeeDevices?.some(dev => dev?.status === "Pending") || false;
                                      const assignedCount = employee?.employeeDevices?.filter(d => d?.status === "Assigned")?.length || 0;
                                      const hasDevices = assignedCount > 0;

                                      return (
                                        <CommandItem
                                          className={`${hasDevices ? "bg-yellow-50 dark:bg-yellow-950/30" : ""}`}
                                          key={employee.id}
                                          onSelect={() => {
                                            setCurrentEmployee(employee);
                                            setEmployeePopoverOpen(false);
                                          }}
                                        >
                                          <div className={`flex flex-col `}>
                                            <span>{employee.name || "Unnamed"} - {employee.department?.name || "No Dept"}</span>
                                            {hasPending && (
                                              <span className="text-xs text-muted-foreground">
                                                Pending assignment
                                              </span>
                                            )}
                                            {
                                              hasDevices && (
                                                <span className="text-xs text-muted-foreground">
                                                  Already assigned to {assignedCount} device(s)
                                                </span>
                                              )
                                            }
                                          </div>
                                        </CommandItem>
                                      );
                                    })}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>

                        </Popover>
                      </div>

                      <div className="space-y-2">
                        <Label>Notes (Optional)</Label>
                        <div className="flex gap-2">
                          <Input
                            placeholder="Assignment notes"
                            value={currentNotes}
                            onChange={(e) => setCurrentNotes(e.target.value)}
                          />
                          <Button
                            type="button"
                            onClick={addAssignment}
                            disabled={!currentDevice || !currentEmployee}
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Add
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {assignments.length > 0 && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-medium">
                          Assignments to Create ({assignments.length})
                        </h3>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setAssignments([])}
                          disabled={assignments.length === 0}
                        >
                          Clear All
                        </Button>
                      </div>
                      <div className="border rounded-md divide-y">
                        {assignments.map((assignment, index) => (
                          <div key={index} className="p-3 flex items-center justify-between">
                            <div>
                              <p className="font-medium">
                                {assignment.device.type} - {assignment.device.brand} {assignment.device.model} {assignment.device.serialNumber}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                → Assigned to: {assignment.employee?.name || "Unnamed"} ({assignment.employee?.department?.name || "No Dept"})
                              </p>
                              {assignment.notes && (
                                <p className="text-sm text-muted-foreground mt-1">
                                  Notes: {assignment.notes}
                                </p>
                              )}
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeAssignment(index)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-4 pt-4">
                    <h3 className="font-medium">Accountability Options</h3>
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="signature-request">
                          Send Signature Requests
                        </Label>
                        <p className="text-sm text-muted-foreground">
                          Send emails to employees with links to sign their
                          accountability forms
                        </p>
                      </div>
                      <Switch
                        id="signature-request"
                        checked={sendSignatureRequest}
                        onCheckedChange={setSendSignatureRequest}
                      />
                    </div>

                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="include-terms"
                        checked={includeTerms}
                        onCheckedChange={(checked) => {
                          setIncludeTerms(checked as boolean);
                        }}
                      />
                      <Label htmlFor="include-terms">
                        Include standard terms and conditions in all forms
                      </Label>
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" type="button" asChild>
                  <Link href="/asset-manager/devices">Cancel</Link>
                </Button>
                <Button
                  type="submit"
                  disabled={assignments.length === 0 || isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    `Create ${assignments.length} Assignment(s)`
                  )}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </section>
      </main>
    </div>
  );
}