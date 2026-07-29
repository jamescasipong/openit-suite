/*
  Warnings:

  - You are about to drop the column `apiKey` on the `EmailProvider` table. All the data in the column will be lost.
  - You are about to drop the column `apiSecret` on the `EmailProvider` table. All the data in the column will be lost.
  - You are about to drop the column `name` on the `EmailProvider` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `EmailProvider` table. All the data in the column will be lost.
  - Added the required column `appPassword` to the `EmailProvider` table without a default value. This is not possible if the table is not empty.
  - Added the required column `email` to the `EmailProvider` table without a default value. This is not possible if the table is not empty.
  - Added the required column `provider` to the `EmailProvider` table without a default value. This is not possible if the table is not empty.
  - Added the required column `secure` to the `EmailProvider` table without a default value. This is not possible if the table is not empty.
  - Added the required column `smtpHost` to the `EmailProvider` table without a default value. This is not possible if the table is not empty.
  - Added the required column `smtpPort` to the `EmailProvider` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "EmailProvider" DROP COLUMN "apiKey",
DROP COLUMN "apiSecret",
DROP COLUMN "name",
DROP COLUMN "updatedAt",
ADD COLUMN     "appPassword" TEXT NOT NULL,
ADD COLUMN     "email" TEXT NOT NULL,
ADD COLUMN     "provider" TEXT NOT NULL,
ADD COLUMN     "secure" BOOLEAN NOT NULL,
ADD COLUMN     "smtpHost" TEXT NOT NULL,
ADD COLUMN     "smtpPort" INTEGER NOT NULL;
