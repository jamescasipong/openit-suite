/*
  Warnings:

  - You are about to drop the column `verifedBy` on the `User` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "User" DROP COLUMN "verifedBy",
ADD COLUMN     "signatureUrl" TEXT;
