/*
  Warnings:

  - You are about to drop the column `status` on the `Employee` table. All the data in the column will be lost.
  - Added the required column `status` to the `EmployeeDevices` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Employee" DROP COLUMN "status",
ADD COLUMN     "employeeStatusId" UUID;

-- AlterTable
ALTER TABLE "EmployeeDevices" ADD COLUMN     "status" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "EmployeeStatus" (
    "id" UUID NOT NULL,
    "status" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),
    "tenantId" UUID NOT NULL,

    CONSTRAINT "EmployeeStatus_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Employee" ADD CONSTRAINT "Employee_employeeStatusId_fkey" FOREIGN KEY ("employeeStatusId") REFERENCES "EmployeeStatus"("id") ON DELETE SET NULL ON UPDATE CASCADE;
