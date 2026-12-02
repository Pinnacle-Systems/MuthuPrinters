import { NoRecordFound } from "../configs/Responses.js";

import { prisma } from "../lib/prisma.js";

async function get(req) {
  const { companyId, active } = req.query;
  const data = await prisma.gsm.findMany({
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
          inwardItems: true,
          purchaseReturnItems: true,
          purchaseCancelItems: true,
          purchaseBillEntryItems: true,
          stocks: true,
          orderItems: true,
          proformaInvoiceItems: true,
          boardQualities: true,
          SalesOrderItems: true,
          PackingItems: true,
          jobCards: true,
          SalesDeliveryItems: true,
          SalesReturnItems: true,
          SalesBillEntryItems: true,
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
  const data = await prisma.gsm.findUnique({
    where: {
      id: parseInt(id),
    },
  });
  if (!data) return NoRecordFound("gsm");

  const counts = await Promise.all([
    prisma.style.count({ where: { gsmId: data.id } }),
    prisma.styleItem.count({ where: { gsmId: data.id } }),
    prisma.poItems.count({ where: { gsmId: data.id } }),
    prisma.inwardItems.count({ where: { gsmId: data.id } }),
    prisma.purchaseReturnItems.count({ where: { gsmId: data.id } }),
    prisma.purchaseCancelItems.count({ where: { gsmId: data.id } }),
    prisma.purchaseBillEntryItems.count({ where: { gsmId: data.id } }),
    prisma.stock.count({ where: { gsmId: data.id } }),
    prisma.orderItems.count({ where: { gsmId: data.id } }),
    prisma.proformaInvoiceItem.count({ where: { gsmId: data.id } }),
    prisma.boardQuality.count({ where: { gsmId: data.id } }),
    prisma.salesOrderItems.count({ where: { gsmId: data.id } }),
    prisma.packingItems.count({ where: { gsmId: data.id } }),
    prisma.jobCard.count({ where: { gsmId: data.id } }),
    prisma.salesDeliveryItems.count({ where: { gsmId: data.id } }),
    prisma.salesReturnItems.count({ where: { gsmId: data.id } }),
    prisma.salesBillEntryItems.count({ where: { gsmId: data.id } }),
  ]);

  const childRecord = counts.reduce((sum, count) => sum + count, 0);
  return { statusCode: 0, data: { ...data, ...{ childRecord } } };
}

async function getSearch(req) {
  const { searchKey } = req.params;
  const { companyId, active } = req.query;
  const data = await prisma.gsm.findMany({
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
  });
  return { statusCode: 0, data: data };
}

async function create(body) {
  const { name, companyId, active } = await body;
  const data = await prisma.gsm.create({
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
  const dataFound = await prisma.gsm.findUnique({
    where: {
      id: parseInt(id),
    },
  });
  if (!dataFound) return NoRecordFound("gsm");
  const data = await prisma.gsm.update({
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
  const data = await prisma.gsm.delete({
    where: {
      id: parseInt(id),
    },
  });
  return { statusCode: 0, data };
}

export { get, getOne, getSearch, create, update, remove };
