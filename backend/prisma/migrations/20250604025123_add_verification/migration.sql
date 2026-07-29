-- AlterTable
ALTER TABLE "User" ADD COLUMN     "verifedBy" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "verifiedAt" TIMESTAMP(3);
