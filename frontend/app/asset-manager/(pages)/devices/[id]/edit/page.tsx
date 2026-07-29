
import EditDeviceForm from "../../components/EditDeviceForm"
import { getDevice } from "../../actions"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default async function EditDevicePage({ params }: { params: Promise<{ id: string }> }) {

  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1 container py-8">
        <div className="flex justify-center items-center h-full">
          <Card className="w-full max-w-md">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <AlertTriangle className="h-12 w-12 text-orange-500" />
              </div>
              <CardTitle>Maintenance Mode</CardTitle>
              <CardDescription>
                Device editing is temporarily unavailable for maintenance and updates.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-sm text-muted-foreground mb-4">
                We're working on improvements to make device management even better. 
                Please check back later.
              </p>
              <Button asChild className="w-full">
                <Link href="/asset-manager/devices">
                  Back to Devices
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )

  
  // const device = await getDevice((await params).id);

  // if (device.error) {
  //   console.error("Error retrieving device:", device.message);
  //   return <div>Error loading device data</div>;
  // }

  // return (
  //   <EditDeviceForm deviceData={device.data}/>
  // )
}
