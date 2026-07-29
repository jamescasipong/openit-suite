-- AlterTable
ALTER TABLE "User" ADD COLUMN     "isTotpEnabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "totpBackupCodes" TEXT,
ADD COLUMN     "totpEnabledAt" TIMESTAMP(3),
ADD COLUMN     "totpSecret" TEXT;
