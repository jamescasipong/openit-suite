"use server"
// Signature page for device accountability form
// This page fetches the signature details and displays the form, employee signs the form
// route: "/asset-manager/signature/[uuid]
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { fetchSignature } from "../actions"
import SignatureForm from "../components/SignatureForm"
import { DeviceDetails } from "../components/device-details"
import { EmployeeDetails } from "../components/employee-details"
import { Label } from "@/components/ui/label"

export default async function SignaturePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  try {
    const signature = await fetchSignature(id)

    console.log("Fetched signature:", signature)

    if (!signature) {
      throw new Error("Signature not found")
    }

    if (signature.signed) {
      return (
        <div className="flex min-h-screen flex-col">
          <main className="flex-1">
            <section className="container py-8">
              <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold tracking-tight">Device Accountability Form</h1>
                <p className="text-muted-foreground">
                  This form has already been signed and submitted.
                </p>
              </div>
            </section>
            <section className="container py-4 max-w-2xl">
              <Card>
                <CardHeader>
                  <CardTitle>Form Already Signed</CardTitle>
                  <CardDescription>
                    This device accountability form was signed on {new Date(signature.signedAt).toLocaleDateString()}.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <DeviceDetails device={signature.employeeDevice.device} />
                    <EmployeeDetails employee={signature.employeeDevice.employee} />
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Signed By</Label>
                      <div className="p-2 border rounded-md">
                        <p>{signature.employeeDevice.employee.name}</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Signature Date</Label>
                      <div className="p-2 border rounded-md">
                        <p>{new Date(signature.signedAt).toLocaleDateString()}</p>
                      </div>
                    </div>

                    {signature.documentUrl && (
                      <div className="space-y-2">
                        <Label>Document</Label>
                        <div className="p-2 border rounded-md">
                          <a
                            href={signature.documentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline"
                          >
                            View Signed Document
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </section>
          </main>
        </div>
      )
    }

    return (
      <SignatureForm
        formId={id}
        employeeDetails={signature.employeeDevice.employee}
        deviceDetails={signature.employeeDevice.device}
        employeeDevice={signature.employeeDevice}
      />
    )
  } catch (error) {
    console.error("Error fetching signature:", error)

    return (
      <div className="flex min-h-screen flex-col">
        <main className="flex-1">
          <section className="container py-8">
            <div className="flex flex-col gap-2">
              <h1 className="text-3xl font-bold tracking-tight">Device Accountability Form</h1>
              <p className="text-muted-foreground">
                Unable to find the form you're looking for.
              </p>
            </div>
          </section>
          <section className="container py-4 max-w-2xl">
            <Card>
              <CardHeader>
                <CardTitle>Form Not Found</CardTitle>
                <CardDescription>
                  The requested form does not exist or has been removed.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Please double-check the link or contact your administrator.
                </p>
              </CardContent>
            </Card>
          </section>
        </main>
      </div>
    )
  }
}
