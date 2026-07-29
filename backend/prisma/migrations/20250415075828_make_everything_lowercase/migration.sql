/*
  Warnings:

  - You are about to drop the column `Processor` on the `Device` table. All the data in the column will be lost.
  - You are about to drop the column `RAM` on the `Device` table. All the data in the column will be lost.
  - You are about to drop the column `Storage` on the `Device` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Device" DROP COLUMN "Processor",
DROP COLUMN "RAM",
DROP COLUMN "Storage",
ADD COLUMN     "processor" UUID,
ADD COLUMN     "ram" UUID,
ADD COLUMN     "storage" UUID;
