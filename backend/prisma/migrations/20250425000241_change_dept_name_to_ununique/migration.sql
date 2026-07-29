-- DropIndex
DROP INDEX "Deparment_name_key";

-- AlterTable
ALTER TABLE "Employee" ADD COLUMN     "status" TEXT DEFAULT 'Active';
