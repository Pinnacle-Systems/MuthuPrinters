import { prisma } from "../lib/prisma.js";

import { NoRecordFound } from "../configs/Responses.js";

async function get(req) {
  const { companyId, active } = req.query;
  const data = await prisma.location.findMany({
    where: {
      companyId: companyId ? parseInt(companyId) : undefined,
      active: active ? Boolean(active) : undefined,
    },
    include: {
      _count: {
        select: {
          purchaseInwards: true,
          stocks: true,
          purchaseInwardReturns: true,
          purchaseCancels: true,
          jobCards: true,
          packings: true,
          salesDeliveries: true,
        },
      },
      Location: {
        select: {
          branchName: true,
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
  const data = await prisma.location.findUnique({
    where: {
      id: parseInt(id),
    },
  });
  if (!data) return NoRecordFound("location");

  const counts = await Promise.all([
    prisma.purchaseInward.count({ where: { storeId: data.id } }),
    prisma.stock.count({ where: { storeId: data.id } }),
    prisma.purchaseInwardReturn.count({ where: { storeId: data.id } }),
    prisma.purchaseCancel.count({ where: { storeId: data.id } }),
    prisma.jobCard.count({ where: { storeId: data.id } }),
    prisma.packing.count({ where: { storeId: data.id } }),
    prisma.salesDelivery.count({ where: { storeId: data.id } }),
  ]);

  const childRecord = counts.reduce((sum, count) => sum + count, 0);
  return { statusCode: 0, data: { ...data, ...{ childRecord } } };
}

async function getSearch(req) {
  const { searchKey } = req.params;
  const { companyId, active } = req.query;
  const data = await prisma.location.findMany({
    where: {
      companyId: companyId ? parseInt(companyId) : undefined,
      active: active ? Boolean(active) : undefined,
      OR: [
        {
          storeName: {
            contains: searchKey,
          },
        },
        {
          Location: {
            branchName: {
              contains: searchKey,
            },
          },
        },
      ],
    },
  });
  return { statusCode: 0, data: data };
}

async function create(body) {
  const {
    storeName,
    locationId,
    isFabric,
    isYarn,
    isAccessory,
    isGarments,
    companyId,
    active,
  } = await body;
  const data = await prisma.location.create({
    data: {
      storeName,
      locationId: parseInt(locationId),
      isFabric,
      isYarn,
      isAccessory,
      isGarments,
      companyId: parseInt(companyId),
      active,
    },
  });
  return { statusCode: 0, data };
}

async function update(id, body) {
  const {
    storeName,
    locationId,
    isFabric,
    isYarn,
    isAccessory,
    isGarments,
    companyId,
    active,
  } = await body;
  const dataFound = await prisma.location.findUnique({
    where: {
      id: parseInt(id),
    },
  });
  if (!dataFound) return NoRecordFound("location");
  const data = await prisma.location.update({
    where: {
      id: parseInt(id),
    },
    data: {
      storeName,
      locationId: parseInt(locationId),
      isFabric,
      isYarn,
      isAccessory,
      isGarments,
      companyId: parseInt(companyId),
      active,
    },
  });
  return { statusCode: 0, data };
}

async function remove(id) {
  const data = await prisma.location.delete({
    where: {
      id: parseInt(id),
    },
  });
  return { statusCode: 0, data };
}

export { get, getOne, getSearch, create, update, remove };
