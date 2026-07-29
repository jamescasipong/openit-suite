-- DropForeignKey
ALTER TABLE "EmployeeDevices" DROP CONSTRAINT "EmployeeDevices_deviceId_fkey";

-- DropForeignKey
ALTER TABLE "EmployeeDevices" DROP CONSTRAINT "EmployeeDevices_employeeId_fkey";

-- AddForeignKey
ALTER TABLE "EmployeeDevices" ADD CONSTRAINT "EmployeeDevices_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "Device"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmployeeDevices" ADD CONSTRAINT "EmployeeDevices_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee"("id") ON DELETE CASCADE ON UPDATE CASCADE;
