import { prisma } from "../lib/prisma.js";

import { NoRecordFound } from "../configs/Responses.js";


async function get(req) {
  const { companyId, active } = req.query;
  const data = await prisma.termsAndConditions.findMany({
    where: {
      companyId: companyId ? parseInt(companyId) : undefined,
      active: active ? Boolean(active) : undefined,
    },
    include:{
      _count:{
        select:{
          pos:true,
          purchaseInwardReturns:true,
          purchaseCancels:true,
          orderEntries:true,
          proformaInvoices:true,
          salesDeliveries:true,
          SalesOrder:true,
          SalesReturn:true,
        }
      }
    }
  });
  return { statusCode: 0, data : 
    data.map((item) => {
      return {
        ...item,
        childRecord : Object.values(item._count || {}).reduce((sum, count) => sum + count, 0)
      }
    })
   };
}

async function getOne(id) {
  const data = await prisma.termsAndConditions.findUnique({
    where: {
      id: parseInt(id),
    },
    include: {
      _count: {
        select: {
          pos: true,
          purchaseInwardReturns: true,
          purchaseCancels: true,
          orderEntries: true,
          proformaInvoices: true,
          salesDeliveries: true,
          SalesOrder: true,
          SalesReturn: true,
        },
      },
    },
  });
  if (!data) return NoRecordFound("termsAndConditions");
  return {
    statusCode: 0,
    data: {
      ...data,
      childRecord: Object.values(data._count || {}).reduce((sum, count) => sum + count, 0),
    },
  };
}

async function getSearch(req) {
  const { companyId, active } = req.query;
  const { searchKey } = req.params;
  const data = await prisma.termsAndConditions.findMany({
    where: {
      country: {
        companyId: companyId ? parseInt(companyId) : undefined,
      },
      active: active ? Boolean(active) : undefined,
      OR: [
        {
          aliasName: {
            contains: searchKey,
          },
        },
      ],
    },
  });
  return { statusCode: 0, data: data };
}

async function create(body) {
  const { description, companyId, active, name } = await body;
  const data = await prisma.termsAndConditions.create({
    data: {
      description,
      active,
      companyId: parseInt(companyId),
      name,
    },
  });
  return { statusCode: 0, data };
}

async function update(id, body) {
  const { description, companyId, active, name } = await body;
  const dataFound = await prisma.termsAndConditions.findUnique({
    where: {
      id: parseInt(id),
    },
  });
  if (!dataFound) return NoRecordFound("termsAndConditions");
  const data = await prisma.termsAndConditions.update({
    where: {
      id: parseInt(id),
    },
    data: {
      description,
      companyId: parseInt(companyId),
      active,
      name,
    },
  });
  return { statusCode: 0, data };
}

async function remove(id) {
  const data = await prisma.termsAndConditions.delete({
    where: {
      id: parseInt(id),
    },
  });
  return { statusCode: 0, data };
}

export { get, getOne, getSearch, create, update, remove };
