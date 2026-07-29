import type React from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { notFound, redirect } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { getDevice } from "../../actions"
import { SurrenderDeviceForm } from "./surrender-device-form"

interface PageProps {
  params: { id: string }
}

async function getDeviceData(id: string) {
  const device = await getDevice(id)

  if (device.error) {
    console.error("Error retrieving device:", device.message)
    return null
  }

  return device.data
}

export default async function SurrenderSpecificDevicePage({ params }: PageProps) {
  const device = await getDeviceData(params.id)

  // Handle device not found
  if (!device) {
    notFound()
  }

  // Handle device not assigned to any employee
  if (!device.employee) {
    return (
      <div className="flex min-h-screen flex-col">
        <main className="flex-1">
          <section className="container py-8">
            <div className="flex items-center justify-center min-h-[400px]">
              <div className="text-center space-y-4">
                <h1 className="text-2xl font-bold">Device Not Assigned</h1>
                <p className="text-muted-foreground">
                  This device is not currently assigned to any employee and cannot be surrendered.
                </p>
                <Button asChild>
                  <Link href="/asset-manager/devices">Back to Devices</Link>
                </Button>
              </div>
            </div>
          </section>
        </main>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">
        <PageHeader device={device} deviceId={params.id} />
        <SurrenderFormSection device={device} deviceId={params.id} />
      </main>
    </div>
  )
}

// Page Header Component
function PageHeader({ device, deviceId }: { device: any; deviceId: string }) {
  return (
    <section className="container py-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" asChild>
            <Link href={`/asset-manager/devices/${deviceId}`}>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Surrender Device</h1>
            <p className="text-muted-foreground">
              {device.brand} {device.model} • {device.serialNumber}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

// Device Details Component
function DeviceDetails({ device }: { device: any }) {
  return (
    <div className="rounded-md border p-4 space-y-2">
      <h3 className="font-medium">Device Details</h3>
      <div className="grid grid-cols-2 gap-2 text-sm">
        <div className="text-muted-foreground">Type:</div>
        <div>{device.type}</div>
        
        <div className="text-muted-foreground">Brand/Model:</div>
        <div>{device.brand} {device.model}</div>
        
        <div className="text-muted-foreground">Serial Number:</div>
        <div>{device.serialNumber}</div>
        
        <div className="text-muted-foreground">Assigned To:</div>
        <div>{device.employee.name}</div>
        
        <div className="text-muted-foreground">Department:</div>
        <div>{device.employee.department?.name ?? "-"}</div>
      </div>
    </div>
  )
}

// Form Section Component
function SurrenderFormSection({ device, deviceId }: { device: any; deviceId: string }) {
  return (
    <section className="container py-4">
      <Card>
        <CardHeader>
          <CardTitle>Device Surrender Form</CardTitle>
          <CardDescription>
            Record the details of this device being returned to inventory
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <DeviceDetails device={device} />
          <SurrenderDeviceForm deviceId={deviceId} device={device} />
        </CardContent>
      </Card>
    </section>
  )
}

// Not Found Page Component
export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">
        <section className="container py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center space-y-4">
              <h1 className="text-2xl font-bold">Device Not Found</h1>
              <p className="text-muted-foreground">
                The device you are looking for does not exist.
              </p>
              <Button asChild>
                <Link href="/asset-manager/devices">Back to Devices</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}