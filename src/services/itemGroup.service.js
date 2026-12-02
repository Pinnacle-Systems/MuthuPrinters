import { prisma } from "../lib/prisma.js";
import { NoRecordFound } from "../configs/Responses.js";

async function get(req) {
  const { companyId, active } = req.query;
  const data = await prisma.itemGroup.findMany({
    where: {
      companyId: companyId ? parseInt(companyId) : undefined,
      active: active ? Boolean(active) : undefined,
    },
    include: {
      _count: {
        select: {
          styles: true,
          styleItems: true,
          poItems: true,
          purchaseCancelItems: true,
          purchaseBillEntryItems: true,
          purchaseReturnItems: true,
          inwardItems: true,
          stocks: true,
          orderItems: true,
          jobCards: true,
          ItemSubGroup: true,
          proformaInvoiceItems: true,
          SalesOrderItems: true,
          PackingItems: true,
          SalesDeliveryItems: true,
          SalesReturnItems: true,
          SalesBillEntryItems: true,
          rateQuotationItems: true,
        },
      },
    },
  });
  return {
    statusCode: 0,
    data: data.map((item) => {
      return {
        ...item,
        childRecord: Object.values(item._count || {}).reduce(
          (sum, count) => sum + count,
          0,
        ),
      };
    }),
  };
}

async function getOne(id) {
  const data = await prisma.itemGroup.findUnique({
    where: {
      id: parseInt(id),
    },
  });
  if (!data) return NoRecordFound("itemGroup");

  const counts = await Promise.all([
    prisma.style.count({ where: { itemGroupId: data.id } }),
    prisma.styleItem.count({ where: { itemGroupId: data.id } }),
    prisma.poItems.count({ where: { itemGroupId: data.id } }),
    prisma.purchaseCancelItems.count({ where: { itemGroupId: data.id } }),
    prisma.purchaseBillEntryItems.count({ where: { itemGroupId: data.id } }),
    prisma.purchaseReturnItems.count({ where: { itemGroupId: data.id } }),
    prisma.inwardItems.count({ where: { itemGroupId: data.id } }),
    prisma.stock.count({ where: { itemGroupId: data.id } }),
    prisma.orderItems.count({ where: { itemGroupId: data.id } }),
    prisma.jobCard.count({ where: { itemGroupId: data.id } }),
    prisma.itemSubGroup.count({ where: { itemGroupId: data.id } }),
    prisma.proformaInvoiceItem.count({ where: { itemGroupId: data.id } }),
    prisma.salesOrderItems.count({ where: { itemGroupId: data.id } }),
    prisma.packingItems.count({ where: { itemGroupId: data.id } }),
    prisma.salesDeliveryItems.count({ where: { itemGroupId: data.id } }),
    prisma.salesReturnItems.count({ where: { itemGroupId: data.id } }),
    prisma.salesBillEntryItems.count({ where: { itemGroupId: data.id } }),
    prisma.rateQuotationItems.count({ where: { itemGroupId: data.id } }),
  ]);

  const childRecord = counts.reduce((sum, count) => sum + count, 0);
  return { statusCode: 0, data: { ...data, ...{ childRecord } } };
}

async function getSearch(req) {
  const { searchKey } = req.params;
  const { companyId, active } = req.query;
  const data = await prisma.itemGroup.findMany({
    where: {
      companyId: companyId ? parseInt(companyId) : undefined,
      active: active ? Boolean(active) : undefined,
      OR: [
        {
          name: {
            contains: searchKey,
          },
        },
      ],
    },
    include: {
      _count: {
        select: {
          styleItems: true,
        },
      },
    },
  });
  return {
    statusCode: 0,
    data: data.map((item) => {
      return {
        ...item,
        childRecord: item._count.styleItems,
      };
    }),
  };
}

async function create(body) {
  const { name, companyId, active } = await body;
  const data = await prisma.itemGroup.create({
    data: {
      name,
      companyId: parseInt(companyId),
      active,
    },
  });
  return { statusCode: 0, data };
}

async function update(id, body) {
  const { name, active } = await body;
  const dataFound = await prisma.itemGroup.findUnique({
    where: {
      id: parseInt(id),
    },
  });
  if (!dataFound) return NoRecordFound("itemGroup");
  const data = await prisma.itemGroup.update({
    where: {
      id: parseInt(id),
    },
    data: {
      name,
      active,
    },
  });
  return { statusCode: 0, data };
}

async function remove(id) {
  const data = await prisma.itemGroup.delete({
    where: {
      id: parseInt(id),
    },
  });
  return { statusCode: 0, data };
}

export { get, getOne, getSearch, create, update, remove };
