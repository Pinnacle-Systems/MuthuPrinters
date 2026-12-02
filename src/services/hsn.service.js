import { prisma } from "../lib/prisma.js";

import { NoRecordFound } from '../configs/Responses.js';


async function get(req) {
    const { companyId, active } = req.query
    let data;
    data = await prisma.hsn.findMany({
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
                    styleItems: true,
                    purchaseReturnItems: true,
                    purchaseCancelItems: true,
                    purchaseBillEntryItems: true,
                    proformaInvoiceItems: true,
                    orderItems: true,
                    salesDeliveryItems: true,
                    SalesOrderItems: true,
                    PackingItems: true,
                    SalesReturnItems: true,
                    SalesBillEntryItems: true,
                    rateQuotationItems: true,
                }
            }
        }
    });
    return {
        statusCode: 0, data: data = data.map(color => ({
            ...color,
            childRecord: Object.values(color?._count || {}).reduce((sum, count) => sum + count, 0)
        })),
    };
}


async function getOne(id) {
    const data = await prisma.hsn.findUnique({
        where: {
            id: parseInt(id)
        }
    })
    if (!data) return NoRecordFound("hsn");

    const counts = await Promise.all([
        prisma.deliveryChallanItems.count({ where: { hsnId: data.id } }),
        prisma.deliveryInvoiceItems.count({ where: { hsnId: data.id } }),
        prisma.poItems.count({ where: { hsnId: data.id } }),
        prisma.inwardItems.count({ where: { hsnId: data.id } }),
        prisma.stock.count({ where: { hsnId: data.id } }),
        prisma.styleItem.count({ where: { hsnId: data.id } }),
        prisma.purchaseReturnItems.count({ where: { hsnId: data.id } }),
        prisma.purchaseCancelItems.count({ where: { hsnId: data.id } }),
        prisma.purchaseBillEntryItems.count({ where: { hsnId: data.id } }),
        prisma.proformaInvoiceItem.count({ where: { hsnId: data.id } }),
        prisma.orderItems.count({ where: { hsnId: data.id } }),
        prisma.salesDeliveryItems.count({ where: { hsnId: data.id } }),
        prisma.salesOrderItems.count({ where: { hsnId: data.id } }),
        prisma.packingItems.count({ where: { hsnId: data.id } }),
        prisma.salesReturnItems.count({ where: { hsnId: data.id } }),
        prisma.salesBillEntryItems.count({ where: { hsnId: data.id } }),
        prisma.rateQuotationItems.count({ where: { hsnId: data.id } }),
    ]);

    const childRecord = counts.reduce((sum, count) => sum + count, 0);
    return { statusCode: 0, data: { ...data, ...{ childRecord } } };
}

async function getSearch(req) {
    const { searchKey } = req.params
    const { companyId, active } = req.query
    const data = await prisma.hsn.findMany({
        where: {
            companyId: companyId ? parseInt(companyId) : undefined,
            active: active ? Boolean(active) : undefined,
            OR: [
                {
                    name: {
                        contains: searchKey,
                    },
                },
                {
                    code: {
                        contains: searchKey,
                    },
                },
            ],
        }
    })
    return { statusCode: 0, data: data };
}

async function create(body) {
    const { name, code, companyId, active, tax } = await body
    const data = await prisma.hsn.create(
        {
            data: {
                name, code, active, tax
            }
        }
    )
    return { statusCode: 0, data };
}

async function update(id, body) {
    const { name, code, active, tax } = await body
    const dataFound = await prisma.hsn.findUnique({
        where: {
            id: parseInt(id)
        }
    })
    if (!dataFound) return NoRecordFound("hsn");
    const data = await prisma.hsn.update({
        where: {
            id: parseInt(id),
        },
        data:
        {
            name, code, active, tax
        },
    })
    return { statusCode: 0, data };
};

async function remove(id) {
    const data = await prisma.hsn.delete({
        where: {
            id: parseInt(id)
        },
    })
    return { statusCode: 0, data };
}

export {
    get,
    getOne,
    getSearch,
    create,
    update,
    remove
}
