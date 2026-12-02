import { prisma } from "../lib/prisma.js";
import { NoRecordFound } from "../configs/Responses.js";

async function get(req) {
  const { companyId, active, isGrey } = req.query;
  let data;
  data = await prisma.color.findMany({
    where: {
      active: active ? Boolean(active) : undefined,
    },
    include: {
      _count: {
        select: {
          DeliveryChallanItems: true,
          DeliveryInvoiceItems: true,
          poItems: true,
          purchaseCancelItems: true,
          purchaseBillEntryItems: true,
          purchaseReturnItems: true,
          inwardItems: true,
          stocks: true,
          JobCards: true,
        },
      },
    },
  });
  return {
    statusCode: 0,
    data: (data = data.map((color) => ({
      ...color,
      childRecord: Object.values(color?._count || {}).reduce(
        (sum, count) => sum + count,
        0,
      ),
    }))),
  };
}

async function getOne(id) {
  const data = await prisma.color.findUnique({
    where: {
      id: parseInt(id),
    },
  });
  if (!data) return NoRecordFound("color");

  const counts = await Promise.all([
    prisma.deliveryChallanItems.count({ where: { colorId: data.id } }),
    prisma.deliveryInvoiceItems.count({ where: { colorId: data.id } }),
    prisma.poItems.count({ where: { colorId: data.id } }),
    prisma.purchaseCancelItems.count({ where: { colorId: data.id } }),
    prisma.purchaseBillEntryItems.count({ where: { colorId: data.id } }),
    prisma.purchaseReturnItems.count({ where: { colorId: data.id } }),
    prisma.inwardItems.count({ where: { colorId: data.id } }),
    prisma.stock.count({ where: { colorId: data.id } }),
    prisma.jobCard.count({ where: { colorId: data.id } }),
  ]);

  const childRecord = counts.reduce((sum, count) => sum + count, 0);

  return {
    statusCode: 0,
    data: { ...data, ...{ childRecord } },
  };
}

async function getSearch(req) {
  const { searchKey } = req.params;
  const { companyId, active } = req.query;
  const data = await prisma.color.findMany({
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
  const { name, active, pantone, isGrey, companyId } = await body;
  const data = await prisma.color.create({
    data: {
      name,
      active,
    },
  });
  return { statusCode: 0, data };
}

async function update(id, body) {
  const { name, active } = await body;
  const dataFound = await prisma.color.findUnique({
    where: {
      id: parseInt(id),
    },
  });
  if (!dataFound) return NoRecordFound("color");
  const data = await prisma.color.update({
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
  const data = await prisma.color.delete({
    where: {
      id: parseInt(id),
    },
  });
  return { statusCode: 0, data };
}

export { get, getOne, getSearch, create, update, remove };
