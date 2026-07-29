// AssignPage.tsx
// route: /asset-manager/devices/assign
export const dynamic = "force-dynamic";
import { retrieveAvailableDevices, retrieveEmployee } from "../actions";
import AssignForm from "../components/AssignForm";


export default async function AssignPage() {
  const employees = (await retrieveEmployee()) as any;

  const availableDevices = await retrieveAvailableDevices() as any;

  console.log("Available employees:", employees);

  if (employees == null || availableDevices == null) {
    return <div>Error fetching data</div>;
  }


  const employeeWithNotAssignedDevices = employees.filter((employee: any) => {
    // Include employees with no devices or all devices are "Surrendered"
    if (employee.employeeStatus?.status === "Resigned") {
      return false;
    }

    if (
      !Array.isArray(employee?.employeeDevices) ||
      employee.employeeDevices.length === 0
    ) {
      return true;
    }

    if (
      employee.employeeDevices.length >= 0 &&
      employee.employeeDevices.some(
        (device: any) => device.status == "Assigned"
      )
    ) {
      return true;
    }
    
    if (
      employee.employeeDevices.length >= 0 &&
      employee.employeeDevices.every(
        (device: any) => device.status == "Surrendered"
      )
    ) {
      return true;
    }


    if (
      employee.employeeDevices.length >= 0 &&
      employee.employeeDevices.some(
        (device: any) => device.status == "Pending"
      )
    ) {
      return true;
    }

    return false;
  });

  console.log("Available devices:", availableDevices);
  console.log("Employees:", employees);

  return (
    <AssignForm
      availableDevices={availableDevices}
      employees={employeeWithNotAssignedDevices}
    />
  );
}
