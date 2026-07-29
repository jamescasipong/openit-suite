-- AlterTable
ALTER TABLE "EmployeeDevices" ADD COLUMN     "surrenderedAt" TIMESTAMP(3),
ALTER COLUMN "status" SET DEFAULT 'Pending';
