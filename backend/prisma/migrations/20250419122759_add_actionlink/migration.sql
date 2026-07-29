/*
  Warnings:

  - You are about to drop the column `assignedBy` on the `Device` table. All the data in the column will be lost.
  - You are about to drop the column `status` on the `Notification` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Device" DROP COLUMN "assignedBy";

-- AlterTable
ALTER TABLE "Notification" DROP COLUMN "status",
ADD COLUMN     "actionLink" TEXT,
ADD COLUMN     "read" BOOLEAN NOT NULL DEFAULT false;
