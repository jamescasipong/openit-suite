import { retrieveDepartments } from "./actions";
import MainSectionDepartment from "./components/main-section";

import type { Department } from "./actions";

export default async function DepartmentPage() {
  const response = await retrieveDepartments() as any;
  
  // Handle error case by providing empty array
  const departments: Department[] = response.error ? [] : response.data;

  return (
    <div className="flex min-h-screen flex-col">
      <MainSectionDepartment departments={departments} />
    </div>
  );
}