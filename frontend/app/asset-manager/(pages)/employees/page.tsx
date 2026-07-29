// app/asset-manager/employees/page.tsx
"use client";

import React, { Suspense } from "react";
import EmployeesUI from "./components/employees-ui";
import { getDepartments, getEmployees, getEmployeeStatuses } from "./actions";
import Loading from "./loading";
import { useQuery } from "@tanstack/react-query";

function EmployeesPageContent() {
  const { data: pageData, isLoading } = useQuery({
    queryKey: ["employeesPageData"],
    queryFn: async () => {
      const [employeesResponse, departmentsResponse, statusesResponse] = await Promise.allSettled([
        getEmployees(),
        getDepartments(),
        getEmployeeStatuses(),
      ]);

      let employees = [];
      if (employeesResponse.status === "fulfilled" && employeesResponse.value) {
        const val = employeesResponse.value;
        if (Array.isArray(val)) {
          employees = val;
        } else if (val && (val as any).data && Array.isArray((val as any).data)) {
          employees = (val as any).data;
        }
      }

      let departments = ["All Department"];
      if (departmentsResponse.status === "fulfilled" && departmentsResponse.value) {
        const val = departmentsResponse.value;
        if (val && (val as any).data && Array.isArray((val as any).data)) {
          departments = ["All Department", ...(val as any).data.map((item: any) => item?.name || "")];
        } else if (Array.isArray(val)) {
          departments = ["All Department", ...val.map((item: any) => item?.name || "")];
        }
      }

      let statuses = ["all"];
      if (statusesResponse.status === "fulfilled" && statusesResponse.value) {
        const val = statusesResponse.value;
        if (Array.isArray(val)) {
          statuses = ["all", ...val.map((item: any) => item?.status || "")];
        } else if (val && (val as any).data && Array.isArray((val as any).data)) {
          statuses = ["all", ...(val as any).data.map((item: any) => item?.status || "")];
        }
      }

      return {
        employees,
        departments,
        statuses
      };
    },
    staleTime: 5 * 60 * 1000, // cache for 5 minutes
  });

  if (isLoading || !pageData) {
    return <Loading />;
  }

  return (
    <EmployeesUI 
      initialEmployees={pageData.employees} 
      departmentOptions={pageData.departments} 
      statusOptions={pageData.statuses} 
    />
  );
}

export default function EmployeesPage() {
  return (
    <Suspense fallback={<Loading />}>
      <EmployeesPageContent />
    </Suspense>
  );
}