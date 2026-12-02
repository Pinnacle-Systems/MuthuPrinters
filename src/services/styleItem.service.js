import { prisma } from "../lib/prisma.js";
import { NoRecordFound } from "../configs/Responses.js";

async function get(req) {
  const { companyId, active } = req.query;

  let data = await prisma.styleItem.findMany({
    where: {
      active: active ? Boolean(active) : undefined,
    },
    include: {
      _count: {
        select: {
          DeliveryChallanItems: true,
          DeliveryInvoiceItems: true,
          poItems: true,
          inwardItems: true,
          stocks: true,
          purchaseReturnItems: true,
          purchaseCancelItems: true,
          purchaseBillEntryItems: true,
          orderItems: true,
          proformaInvoiceItems: true,
          JobCardsOrderItem: true,
          productionAllocations: true,
          salesDeliveryItems: true,
          JobCardsLabel: true,
          SalesOrderItems: true,
          PackingItems: true,
          SalesReturnItems: true,
          SalesBillEntryItems: true,
          rateQuotationItems: true,
        },
      },
      SizeTemplate: {
        select: {
          SizeTemplateList: {
            select: {
              sizeId: true,
            },
          },
        },
      },
      ItemGroup: {
        select: {
          name: true,
        },
      },
      ItemSubGroup: true,
    },
  });
  return {
    statusCode: 0,
    data: (data = data.map((color) => ({
      ...color,
      childRecord: Object.values(color?._count || {}).reduce((sum, count) => sum + count, 0),
    }))),
  };
}

async function getOne(id) {
  const data = await prisma.styleItem.findUnique({
    where: {
      id: parseInt(id),
    },
    include: {
      Hsn: true,
      _count: {
        select: {
          DeliveryChallanItems: true,
          DeliveryInvoiceItems: true,
          poItems: true,
          inwardItems: true,
          stocks: true,
          purchaseReturnItems: true,
          purchaseCancelItems: true,
          purchaseBillEntryItems: true,
          orderItems: true,
          proformaInvoiceItems: true,
          JobCardsOrderItem: true,
          productionAllocations: true,
          salesDeliveryItems: true,
          JobCardsLabel: true,
          SalesOrderItems: true,
          PackingItems: true,
          SalesReturnItems: true,
          SalesBillEntryItems: true,
          rateQuotationItems: true,
        },
      },
    },
  });
  if (!data) return NoRecordFound("styleItem");
  return {
    statusCode: 0,
    data: {
      ...data,
      childRecord: Object.values(data?._count || {}).reduce((sum, count) => sum + count, 0),
    },
  };
}

async function getSearch(req) {
  const { searchKey } = req.params;
  const { companyId, active } = req.query;
  const data = await prisma.styleItem.findMany({
    where: {
      // companyId: companyId ? parseInt(companyId) : undefined,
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
  const {
    name,
    aliasName,
    active,
    code,
    hsnId,
    uomId,
    sizeTemplateId,
    itemGroupId,
    itemSubGroupId,
    gsmId,
  } = await body;
  const data = await prisma.styleItem.create({
    data: {
      name,
      aliasName,
      active,
      code,
      hsnId: parseInt(hsnId) || null,
      uomId: parseInt(uomId) || null,
      itemGroupId: parseInt(itemGroupId) || null,
      itemSubGroupId: parseInt(itemSubGroupId) || null,
      sizeTemplateId: parseInt(sizeTemplateId) || null,
      gsmId: parseInt(gsmId) || null,
    },
  });
  return { statusCode: 0, data };
}

async function update(id, body) {
  const {
    name,
    active,
    aliasName,
    code,
    hsnId,
    uomId,
    sizeTemplateId,
    itemGroupId,
    itemSubGroupId,
    gsmId,
  } = await body;

  const dataFound = await prisma.styleItem.findUnique({
    where: {
      id: parseInt(id),
    },
  });
  if (!dataFound) return NoRecordFound("styleItem");
  const data = await prisma.styleItem.update({
    where: {
      id: parseInt(id),
    },
    data: {
      name,
      aliasName,
      active,
      code,
      hsnId: parseInt(hsnId) || null,
      uomId: parseInt(uomId) || null,
      itemGroupId: parseInt(itemGroupId) || null,
      itemSubGroupId: parseInt(itemSubGroupId) || null,
      sizeTemplateId: parseInt(sizeTemplateId) || null,
      gsmId: parseInt(gsmId) || null,
    },
  });
  return { statusCode: 0, data };
}

async function remove(id) {
  const data = await prisma.styleItem.delete({
    where: {
      id: parseInt(id),
    },
  });
  return { statusCode: 0, data };
}

export { get, getOne, getSearch, create, update, remove };
