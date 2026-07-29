-- DropForeignKey
ALTER TABLE "User" DROP CONSTRAINT "User_tenantId_fkey";

-- AlterTable
ALTER TABLE "Device" ADD COLUMN     "Processor" UUID,
ADD COLUMN     "RAM" UUID,
ADD COLUMN     "Storage" UUID,
ADD COLUMN     "purchaseDate" TEXT,
ADD COLUMN     "warrantyExpiryDate" TEXT;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
