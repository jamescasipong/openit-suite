/*
  Warnings:

  - The `assignedBy` column on the `Device` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "Device" DROP COLUMN "assignedBy",
ADD COLUMN     "assignedBy" TIMESTAMP(3);
