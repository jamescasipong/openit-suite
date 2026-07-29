"use client";

import { AnimatedNumber } from "@/components/shared/animated-numbers";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import useChangeTitle from "@/hooks/changeTitle";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

export default function InterviewOverviewCard({devices, employees}: any)  {
    console.log("Devices in InterviewOverviewCard:", devices);

    useChangeTitle("Dashboard Overview");
    
    const recentSurrenders = 5; // Placeholder value, replace with actual data

    return <div className="container py-4">
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">
            Total Devices
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            <AnimatedNumber value={devices?.length} />
          </div>
          <p className="text-xs text-muted-foreground">
            +6 from last month
          </p>
        </CardContent>
        <CardFooter className="pt-2">
          <Link
            href="/asset-manager/devices"
            className="text-xs text-muted-foreground underline-offset-4 hover:underline flex items-center"
          >
            View all devices
            <ArrowUpRight className="ml-1 h-3 w-3" />
          </Link>
        </CardFooter>
      </Card>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">
            Assigned Devices
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            <AnimatedNumber
              value={
                devices?.filter((a: any) => a.status == "Assigned").length
              }
            />
          </div>
          <p className="text-xs text-muted-foreground">
            {devices?.length > 0 ? (
              (devices?.filter((a: any) => a.status == "Assigned").length /
                devices?.length) *
              100
            ).toFixed(0) + "% of total inventory" : "0% of total inventory"}
          </p>
        </CardContent>
        <CardFooter className="pt-2">
          <Link
            href="/asset-manager/devices?status=assigned"
            className="text-xs text-muted-foreground underline-offset-4 hover:underline flex items-center"
          >
            View assigned devices
            <ArrowUpRight className="ml-1 h-3 w-3" />
          </Link>
        </CardFooter>
      </Card>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">
            Pending Assignments
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            <AnimatedNumber
              value={
                devices?.filter((a) => a.employeeDevices.some((b: any) => b.status == "Pending")).length
              }
            />
          </div>
          <p className="text-xs text-muted-foreground">
            {devices?.length > 0 ? (
              (devices?.filter((a) => a.employeeDevices.some((b: any) => b.status == "Pending")).length /
                devices?.length) *
              100
            ).toFixed(0) + "% of total inventory" : "0% of total inventory"}
          </p>
        </CardContent>
        <CardFooter className="pt-2">
          <Link
            href="/asset-manager/history?action=pending"
            className="text-xs text-muted-foreground underline-offset-4 hover:underline flex items-center"
          >
            View pending devices
            <ArrowUpRight className="ml-1 h-3 w-3" />
          </Link>
        </CardFooter>
      </Card>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">
            Available Devices
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {
              <AnimatedNumber
                value={
                  devices?.filter((a: any) => a.status == "Available")
                    .length
                }
              />
            }
          </div>
          <p className="text-xs text-muted-foreground">
            {devices?.length > 0 ? (
              (devices?.filter((a: any) => a.status === "Available")
                .length /
                devices?.length) *
              100
            ).toFixed(0) + "% of total inventory" : "0% of total inventory"}
          </p>
        </CardContent>
        <CardFooter className="pt-2">
          <Link
            href="/asset-manager/devices?status=available"
            className="text-xs text-muted-foreground underline-offset-4 hover:underline flex items-center"
          >
            View available devices
            <ArrowUpRight className="ml-1 h-3 w-3" />
          </Link>
        </CardFooter>
      </Card>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">
            Total Active Employees
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
          <AnimatedNumber
              value={
                  employees.filter(a => a.employeeStatus?.status !== "Resigned").length
              }
          />
          </div>
          <p className="text-xs text-muted-foreground">
            Entire Active Employees
          </p>
        </CardContent>
        <CardFooter className="pt-2">
          <Link
            href="/asset-manager/employees?status=Active"
            className="text-xs text-muted-foreground underline-offset-4 hover:underline flex items-center"
          >
            View Active Employees
            <ArrowUpRight className="ml-1 h-3 w-3" />
          </Link>
        </CardFooter>
      </Card>
    </div>
  </div>
}