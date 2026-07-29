/*
  Warnings:

  - Added the required column `assignedBy` to the `EmployeeDevices` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "EmployeeDevices" ADD COLUMN     "assignedBy" UUID NOT NULL;
