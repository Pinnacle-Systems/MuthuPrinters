-- AlterTable
ALTER TABLE "Packing" ADD COLUMN     "locationId" INTEGER,
ADD COLUMN     "storeId" INTEGER;

-- AddForeignKey
ALTER TABLE "Packing" ADD CONSTRAINT "Packing_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Location"("id") ON DELETE SET NULL ON UPDATE CASCADE;
