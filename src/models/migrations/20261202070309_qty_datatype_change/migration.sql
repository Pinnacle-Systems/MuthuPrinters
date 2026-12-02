/*
  Warnings:

  - The `netAmount` column on the `SalesBillEntry` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `netAmount` column on the `SalesDelivery` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `orderQty` column on the `SalesDeliveryItems` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `orderQty` column on the `SalesReturnItems` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `qty` column on the `SalesReturnSizeBreakup` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `returnQty` column on the `SalesReturnSizeBreakup` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "SalesBillEntry" DROP COLUMN "netAmount",
ADD COLUMN     "netAmount" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "SalesDelivery" DROP COLUMN "netAmount",
ADD COLUMN     "netAmount" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "SalesDeliveryItems" DROP COLUMN "orderQty",
ADD COLUMN     "orderQty" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "SalesReturnItems" DROP COLUMN "orderQty",
ADD COLUMN     "orderQty" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "SalesReturnSizeBreakup" DROP COLUMN "qty",
ADD COLUMN     "qty" DOUBLE PRECISION,
DROP COLUMN "returnQty",
ADD COLUMN     "returnQty" DOUBLE PRECISION;
