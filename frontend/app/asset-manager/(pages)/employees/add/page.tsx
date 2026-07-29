"use server"

import type React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getDepartments, getEmployeeStatuses } from "../actions";
import AddEmployeeUI from "../components/add-employee-ui";
import { Suspense } from "react";
import AddLoading from "./loading";

const getPageData = async () => {
  try {
    const [departments, employeeStatuses] = await Promise.all([
      getDepartments(),
      getEmployeeStatuses(),
    ]);

    console.log("Departments:", departments);
    console.log("Employee Statuses:", employeeStatuses);
    return {
      departments: departments.data,
      statuses: employeeStatuses
    };
  } catch (error) {

    return {
      departments: ["All Department"],
      statuses: ["all"],
    };
  }
};

export default async function AddEmployeePage() {
  const { departments, statuses } = await getPageData();

  console.log("Departments:", departments);
  console.log("Statuses:", statuses);

  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">
        <section className="container py-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                Add New Employee
              </h1>
              <p className="text-muted-foreground">
                Add a new employee to the system.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" asChild>
                <Link href="/asset-manager/employees">Cancel</Link>
              </Button>
            </div>
          </div>
        </section>
        <section className="container py-4">
          <Card>
            <CardHeader>
              <CardTitle>Employee Information</CardTitle>
              <CardDescription>
                Enter the details of the new employee.
              </CardDescription>
            </CardHeader>
            <Suspense fallback={<AddLoading />}>
              <AddEmployeeUI
                departments={departments}
                employeeStatuses={statuses}
              />
            </Suspense>
          </Card>
        </section>
      </main>
    </div>
  );
}
