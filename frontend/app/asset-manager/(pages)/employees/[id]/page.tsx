import { notFound } from "next/navigation";
import { getEmployee } from "../actions";
import { Suspense } from "react";
import EmployeeDetailsSkeleton from "./loading";
import EmployeeDetailsUI from "../components/employee-details";

export default async function EmployeeDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const employee = await getEmployee(id);
  
  if (employee.success === false) {
    return notFound();
  }

  return (
    <Suspense fallback={<EmployeeDetailsSkeleton />}>
      <EmployeeDetailsUI employee={employee.data} employeeId={id} />
    </Suspense>
  );
}