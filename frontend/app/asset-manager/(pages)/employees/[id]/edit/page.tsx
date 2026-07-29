// app/asset-manager/employees/[id]/edit/page.tsx
import { Suspense } from "react";
import EmployeeEditForm from "../../components/employee-edit-form";
import { getDepartments, getEmployee, getEmployeeStatuses } from "../../actions";
import { EmployesPageSkeleton } from "@/components/ui/custom-skeleton";
import Loading from "./loading";

export default async function EditEmployeePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const employeeData = await getEmployee(id);
  const departmentsData = await getDepartments();
  const employeeStatuses = await getEmployeeStatuses();


  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">
        <section className="container py-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                Edit Employee
              </h1>
              <p className="text-muted-foreground">{employeeData.data.name}</p>
            </div>
          </div>
        </section>
        <section className="container py-4">
          <Suspense fallback={<Loading/>}>
            <EmployeeEditForm 
              employee={employeeData.data} 
              departments={departmentsData.data} 
              employeeStatuses={employeeStatuses}
            />
          </Suspense>
        </section>
      </main>
    </div>
  );
}