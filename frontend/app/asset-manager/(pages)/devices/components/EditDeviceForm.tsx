"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { updateDevice } from "../actions";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import useChangeTitle from "@/hooks/changeTitle";

export default function EditDeviceForm({ deviceData }: any) {
  console.log("Device Data in EditDeviceForm:", deviceData);

  useChangeTitle("Edit Device");

  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    type: deviceData.type,
    brand: deviceData.brand,
    model: deviceData.model,
    serialNumber: deviceData.serialNumber,
    status: deviceData.status,
    purchaseDate: deviceData.purchaseDate,
    warrantyExpiryDate: deviceData.warrantyExpiryDate,
    processor: deviceData.processor,
    ram: deviceData.ram,
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  console.log("Form Data:", formData);

  const handleSelectDateChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    toast.loading("Updating device...", {
      description: "Please wait while we update the device.",
    });

    try {
      const result = await updateDevice(deviceData.id, formData);
      toast.dismiss();

      console.log("Update result:", result);

      toast.success("Device updated successfully!", {
        description: "The device details have been updated.",
      });

      // Redirect to the device details page
      router.push(`/asset-manager/devices/${deviceData.id}`);
    } catch (error: any) {
      console.error("Error updating device:", error);
      toast.dismiss();
      
      const errorMessage = error.response?.data?.message || error.message || "An error occurred while updating the device.";
      
      toast.error("Failed to update device", {
        description: errorMessage,
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">
        <section className="container py-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" asChild>
                <Link href={`/asset-manager/devices/${deviceData.id}`}>
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              </Button>
              <div>
                <h1 className="text-3xl font-bold tracking-tight">
                  Edit Device
                </h1>
                <p className="text-muted-foreground">
                  {formData.brand} {formData.model} • {formData.serialNumber}
                </p>
              </div>
            </div>
          </div>
        </section>
        <section className="container py-4">
          <Card>
            <form onSubmit={handleSubmit}>
              <CardHeader>
                <CardTitle>Device Information</CardTitle>
                <CardDescription>
                  Update the details of this device.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="type">Device Type</Label>
                      <Select
                        value={formData.type}
                        onValueChange={(value) =>
                          handleSelectChange("type", value)
                        }
                        required
                      >
                        <SelectTrigger id="type">
                          <SelectValue placeholder="Select device type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Laptop">Laptop</SelectItem>
                          <SelectItem value="Desktop">Desktop</SelectItem>
                          <SelectItem value="Monitor">Monitor</SelectItem>
                          <SelectItem value="Tablet">Tablet</SelectItem>
                          <SelectItem value="Phone">Phone</SelectItem>
                          <SelectItem value="Printer">Printer</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="status">Status</Label>
                      <Select
                        value={formData.status}
                        onValueChange={(value) =>
                          handleSelectChange("status", value)
                        }
                        required
                      >
                        <SelectTrigger id="status">
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Available">Available</SelectItem>
                          <SelectItem value="Maintenance">
                            Maintenance
                          </SelectItem>
                          <SelectItem value="Retired">Retired</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="brand">Brand</Label>
                      <Input
                        id="brand"
                        name="brand"
                        value={formData.brand}
                        onChange={handleChange}
                        placeholder="e.g., Dell, Apple, HP"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="model">Model</Label>
                      <Input
                        id="model"
                        name="model"
                        value={formData.model}
                        onChange={handleChange}
                        placeholder="e.g., XPS 15, MacBook Pro"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="serialNumber">Serial Number</Label>
                      <Input
                        id="serialNumber"
                        name="serialNumber"
                        value={formData.serialNumber}
                        onChange={handleChange}
                        placeholder="Enter device serial number"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="purchaseDate">Purchase Date</Label>
                      <Input
                        id="purchaseDate"
                        name="purchaseDate"
                        type="date"
                        value={formData.purchaseDate}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="warrantyExpiry">Warranty Expiry</Label>
                      <Input
                        id="warrantyExpiry"
                        name="warrantyExpiry"
                        type="date"
                        value={formData.warrantyExpiryDate}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-medium mb-4">
                      Device Specifications
                    </h3>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="processor">Processor</Label>
                        <Input
                          id="processor"
                          name="processor"
                          value={formData.processor}
                          onChange={handleChange}
                          placeholder="e.g., Intel Core i7, Apple M1"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="ram">RAM</Label>
                        <Input
                          id="ram"
                          name="ram"
                          value={formData.ram}
                          onChange={handleChange}
                          placeholder="e.g., 16GB DDR4"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-end gap-2">
                <Button variant="outline" type="button" asChild>
                  <Link href={`/asset-manager/devices/${deviceData.id}`}>
                    Cancel
                  </Link>
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    "Saving..."
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Update Device
                    </>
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
