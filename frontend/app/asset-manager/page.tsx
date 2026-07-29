// IT Asset Managemnent or IT Asset Device Tracker Dashboard
// route: /asset-manager
import Link from "next/link";
export const dynamic = "force-dynamic";

import { Laptop, Users, History, FileText, Plus, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getDevices, retrieveEmployee } from "./(pages)/devices/actions";
import InterviewOverviewCard from "./components/InterviewOverviewCard";
import { Suspense } from "react";
import Loading from "./loading";

export default async function AssetManagerDashboard() {
  const response = await getDevices();
  const employeeResponse = await retrieveEmployee()
  
  console.log("Devices in AssetManagerDashboard:", response);

  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">
        <section className="container py-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                Asset Manager Dashboard
              </h1>
              <p className="text-muted-foreground">
                Manage and track your IT assets and employee device assignments.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button asChild>
                <Link href="/asset-manager/devices/assign">
                  <Plus className="mr-2 h-4 w-4" />
                  Assign Device
                </Link>
              </Button>
            </div>
          </div>
        </section>

        <Suspense fallback={<Loading />}>
          <InterviewOverviewCard devices={response} employees={employeeResponse} />
        </Suspense>

        <section className="container py-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            
            {/* Device Management Actions */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <div className="bg-blue-100 text-blue-700 rounded-lg p-2">
                    <Laptop className="h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle>Device Management</CardTitle>
                    <CardDescription>Manage device assignments</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full justify-start" asChild>
                  <Link href="/asset-manager/devices/assign">
                    <Laptop className="mr-2 h-4 w-4" />
                    Assign Device
                  </Link>
                </Button>
                <Button
                  className="w-full justify-start"
                  variant="outline"
                  asChild
                >
                  <Link href="/asset-manager/devices/surrender">
                    <RotateCcw className="mr-2 h-4 w-4" />
                    Record Surrender
                  </Link>
                </Button>
                <Button
                  className="w-full justify-start"
                  variant="outline"
                  asChild
                >
                  <Link href="/asset-manager/devices/add">
                    <Plus className="mr-2 h-4 w-4" />
                    Add New Device
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Employee Management Actions */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <div className="bg-green-100 text-green-700 rounded-lg p-2">
                    <Users className="h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle>Employee Management</CardTitle>
                    <CardDescription>Manage employee records</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  className="w-full justify-start"
                  variant="outline"
                  asChild
                >
                  <Link href="/asset-manager/employees/add">
                    <Users className="mr-2 h-4 w-4" />
                    Add New Employee
                  </Link>
                </Button>
                <Button
                  className="w-full justify-start"
                  variant="outline"
                  asChild
                >
                  <Link href="/asset-manager/employees">
                    <Users className="mr-2 h-4 w-4" />
                    View All Employees
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Reports & History Actions */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <div className="bg-purple-100 text-purple-700 rounded-lg p-2">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle>Reports & History</CardTitle>
                    <CardDescription>View data and analytics</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  className="w-full justify-start"
                  variant="outline"
                  asChild
                >
                  <Link href="/asset-manager/history">
                    <History className="mr-2 h-4 w-4" />
                    View History
                  </Link>
                </Button>
                <Button
                  className="w-full justify-start"
                  variant="outline"
                  asChild
                >
                  <Link href="/asset-manager/reports">
                    <FileText className="mr-2 h-4 w-4" />
                    Generate Reports
                  </Link>
                </Button>
              </CardContent>
            </Card>

          </div>
        </section>
      </main>
    </div>
  );
}