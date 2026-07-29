-- AddForeignKey
ALTER TABLE "SignFormSession" ADD CONSTRAINT "SignFormSession_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
