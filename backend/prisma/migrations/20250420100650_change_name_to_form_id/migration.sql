/*
  Warnings:

  - You are about to drop the column `deviceId` on the `SignFormSession` table. All the data in the column will be lost.
  - You are about to drop the column `employeeId` on the `SignFormSession` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `SignFormSession` table. All the data in the column will be lost.
  - You are about to drop the column `sessionId` on the `SignFormSession` table. All the data in the column will be lost.
  - Added the required column `formId` to the `SignFormSession` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "SignFormSession" DROP CONSTRAINT "SignFormSession_deviceId_fkey";

-- DropForeignKey
ALTER TABLE "SignFormSession" DROP CONSTRAINT "SignFormSession_employeeId_fkey";

-- DropIndex
DROP INDEX "SignFormSession_sessionId_key";

-- AlterTable
ALTER TABLE "SignFormSession" DROP COLUMN "deviceId",
DROP COLUMN "employeeId",
DROP COLUMN "isActive",
DROP COLUMN "sessionId",
ADD COLUMN     "employeeDeviceId" UUID,
ADD COLUMN     "formId" UUID NOT NULL,
ADD COLUMN     "signed" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "signedAt" TIMESTAMP(3);

-- AddForeignKey
ALTER TABLE "SignFormSession" ADD CONSTRAINT "SignFormSession_employeeDeviceId_fkey" FOREIGN KEY ("employeeDeviceId") REFERENCES "EmployeeDevices"("id") ON DELETE CASCADE ON UPDATE CASCADE;
