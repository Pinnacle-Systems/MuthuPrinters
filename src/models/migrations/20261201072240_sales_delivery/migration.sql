-- AlterTable
ALTER TABLE "SalesDelivery" ADD COLUMN     "locationId" INTEGER,
ADD COLUMN     "storeId" INTEGER;

-- AddForeignKey
ALTER TABLE "SalesDelivery" ADD CONSTRAINT "SalesDelivery_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Location"("id") ON DELETE SET NULL ON UPDATE CASCADE;
