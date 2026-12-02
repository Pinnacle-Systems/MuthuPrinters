import { prisma } from "../lib/prisma.js";

import { NoRecordFound } from '../configs/Responses.js';



async function get(req) {
    const { companyId, active } = req.query
    let data;
    data = await prisma.uom.findMany({
        where: {
            companyId: companyId ? parseInt(companyId) : undefined,
            active: active ? Boolean(active) : undefined,
        },
        include: {
            _count: {
                select: {
                    Product: true,
                    ProductUomPriceDetails: true,
                    PoReturnItems: true,
                    SalesBillItems: true,
                    SalesReturnItems: true,
                    DeliveryChallanItems: true,
                    DeliveryInvoiceItems: true,
                    poItems: true,
                    inwardItems: true,
                    stocks: true,
                    purchaseReturnItems: true,
                    purchaseCancelItems: true,
                    purchaseBillEntryItems: true,
                    styles: true,
                    styleItems: true,
                    orderItems: true,
                    proformaInvoiceItems: true,
                    salesDeliveryItems: true,
                    SalesOrderItems: true,
                    PackingItems: true,
                    SalesBillEntryItems: true,
                    PackingBreakup: true,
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
    const data = await prisma.uom.findUnique({
        where: {
            id: parseInt(id)
        },
        include: {
            _count: {
                select: {
                    Product: true,
                    ProductUomPriceDetails: true,
                    PoReturnItems: true,
                    SalesBillItems: true,
                    SalesReturnItems: true,
                    DeliveryChallanItems: true,
                    DeliveryInvoiceItems: true,
                    poItems: true,
                    inwardItems: true,
                    stocks: true,
                    purchaseReturnItems: true,
                    purchaseCancelItems: true,
                    purchaseBillEntryItems: true,
                    styles: true,
                    styleItems: true,
                    orderItems: true,
                    proformaInvoiceItems: true,
                    salesDeliveryItems: true,
                    SalesOrderItems: true,
                    PackingItems: true,
                    SalesBillEntryItems: true,
                    PackingBreakup: true,
                }
            }
        }
    })
    if (!data) return NoRecordFound("uom");
    return {
        statusCode: 0,
        data: {
            ...data,
            childRecord: Object.values(data?._count || {}).reduce((sum, count) => sum + count, 0),
        }
    };

}



async function getSearch(req) {
    const { searchKey } = req.params
    const { companyId, active } = req.query
    const data = await prisma.uom.findMany({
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
        }
    })
    return { statusCode: 0, data: data };
}

async function create(body) {
    const { name, companyId, active } = await body
    const data = await prisma.uom.create(
        {
            data: {
                name, companyId: parseInt(companyId), active
            }
        }
    )
    return { statusCode: 0, data };
}

async function update(id, body) {
    const { name, active } = await body
    const dataFound = await prisma.uom.findUnique({
        where: {
            id: parseInt(id)
        }
    })
    if (!dataFound) return NoRecordFound("uom");
    const data = await prisma.uom.update({
        where: {
            id: parseInt(id),
        },
        data:
        {
            name, active
        },
    })
    return { statusCode: 0, data };
};

async function remove(id) {
    const data = await prisma.uom.delete({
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
