import { prisma } from "../lib/prisma.js";

import { NoRecordFound } from "../configs/Responses.js";
import { exclude } from "../utils/helper.js";

async function get(req) {
  const { companyId, active } = req.query;
  const data = await prisma.taxTemplate.findMany({
    where: {
      companyId: companyId ? parseInt(companyId) : undefined,
      active: active ? Boolean(active) : undefined,
    },
    include: {
      _count: {
        select: {
          pos: true,
          purchaseBillEntries: true,
          purchaseInwards: true,
          productionInwards: true,
          proformaInvoices: true,
          processBills: true,
          salesDeliveries: true,
          orderEntries: true,
          SalesOrder: true,
          SalesReturn: true,
          SalesBillEntry: true,
        },
      },
    },
  });
  return {
    statusCode: 0,
    data: data.map((item) => {
      return {
        ...item,
        childRecord:
          item._count.pos +
          item._count.purchaseBillEntries +
          item._count.purchaseInwards +
          item._count.productionInwards +
          item._count.proformaInvoices +
          item._count.processBills +
          item._count.salesDeliveries +
          item._count.orderEntries +
          item._count.SalesOrder +
          item._count.SalesReturn +
          item._count.SalesBillEntry,
      };
    }),
  };
}

async function getOne(id) {
  const data = await prisma.taxTemplate.findUnique({
    where: {
      id: parseInt(id),
    },
    include: {
      TaxTemplateDetails: true,
    },
  });
  const childRecordPo = await prisma.po.count({
    where: {
      taxTemplateId: data.id,
    },
  });
  const childRecordBill = await prisma.purchaseBillEntry.count({
    where: {
      taxTemplateId: data.id,
    },
  });
  const childRecordPurchaseInward = await prisma.purchaseInward.count({
    where: {
      taxTemplateId: data.id,
    },
  });
  const childRecordProductionInward = await prisma.productionInward.count({
    where: {
      taxTemplateId: data.id,
    },
  });
  const childRecordProformaInvoice = await prisma.proformaInvoice.count({
    where: {
      taxTemplateId: data.id,
    },
  });
  const childRecordProcessBill = await prisma.ProcessBill.count({
    where: {
      taxTemplateId: data.id,
    },
  });
  const childRecordSalesDelivery = await prisma.salesDelivery.count({
    where: {
      taxTemplateId: data.id,
    },
  });
  const childRecordOrderEntry = await prisma.orderEntry.count({
    where: {
      taxTemplateId: data.id,
    },
  });
  const childRecordSalesReturn = await prisma.salesReturn.count({
    where: {
      taxTemplateId: data.id,
    },
  });
  const childRecordSalesOrder = await prisma.salesOrder.count({
    where: {
      taxTemplateId: data.id,
    },
  });
  const childRecordSalesBillEntry = await prisma.salesBillEntry.count({
    where: {
      taxTemplateId: data.id,
    },
  });
  if (!data) return NoRecordFound("taxTemplate");
  return {
    statusCode: 0,
    data: {
      ...data,
      ...{
        childRecord:
          childRecordPo +
          childRecordBill +
          childRecordPurchaseInward +
          childRecordProductionInward +
          childRecordProformaInvoice +
          childRecordProcessBill +
          childRecordSalesDelivery +
          childRecordOrderEntry +
          childRecordSalesReturn +
          childRecordSalesOrder +
          childRecordSalesBillEntry,
      },
    },
  };
}

async function getSearch(req) {
  const { searchKey } = req.params;
  const { companyId, active } = req.query;
  const data = await prisma.taxTemplate.findMany({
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
  const { name, companyId, active, taxTemplateDetails } = await body;
  const data = await prisma.taxTemplate.create({
    data: {
      name,
      companyId: parseInt(companyId),
      active,
      TaxTemplateDetails: {
        createMany: {
          data: taxTemplateDetails.map((temp) => {
            temp["taxTermId"] = parseInt(temp["taxTermId"]);
            return temp;
          }),
        },
      },
    },
  });
  return { statusCode: 0, data };
}

async function update(id, body) {
  const { name, companyId, active, taxTemplateDetails } = await body;
  const dataFound = await prisma.taxTemplate.findUnique({
    where: {
      id: parseInt(id),
    },
  });
  if (!dataFound) return NoRecordFound("taxTemplate");
  const data = await prisma.taxTemplate.update({
    where: {
      id: parseInt(id),
    },
    data: {
      name,
      companyId: parseInt(companyId),
      active,
      TaxTemplateDetails: {
        deleteMany: {},
        createMany: {
          data: taxTemplateDetails.map((temp) => {
            temp["taxTermId"] = parseInt(temp["taxTermId"]);
            return exclude(temp, ["id", "taxTemplateId"]);
          }),
        },
      },
    },
  });
  return { statusCode: 0, data };
}

async function remove(id) {
  const data = await prisma.taxTemplate.delete({
    where: {
      id: parseInt(id),
    },
  });
  return { statusCode: 0, data };
}

export { get, getOne, getSearch, create, update, remove };
