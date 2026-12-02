import { prisma } from "../lib/prisma.js";
import { NoRecordFound } from "../configs/Responses.js";

async function get(req) {
  const { companyId, active } = req.query;
  let data;
  data = await prisma.city.findMany({
    where: {
      state: {
        country: {
          companyId: companyId ? parseInt(companyId) : undefined,
        },
      },
      active: active ? Boolean(active) : undefined,
    },
    // select: {
    //     name: true,
    //     code: true,
    //     active: true
    //     , id: true,
    //     stateId: true,
    //     state: {
    //         select: {
    //             name: true,

    //             country: {
    //                 select: {
    //                     name: true
    //                 }
    //             }
    //         }
    //     }
    // }
    include: {
      state: {
        select: {
          name: true,
          country: {
            select: {
              name: true,
            },
          },
        },
      },
      _count: {
        select: {
          doctorLocalCity: true,
          doctorPermCity: true,
          Party: true,
          PartyBranch: true,
          bank: true,
          proformaInvoiceDelivery: true,
          proformaInvoiceLoading: true,
          orderEntryDelivery: true,
          orderEntryLoading: true,
          SalesOrderDelivery: true,
          SalesOrderLoading: true,
          SalesDeliveryDelivery: true,
          SalesDeliveryLoading: true,
          SalesBillEntryLoading: true,
          SalesBillEntryDelivery: true,
        },
      },
    },
  });
  return {
    statusCode: 0,
    data: (data = data.map((order) => ({
      ...order,
      childRecord: Object.values(order._count || {}).reduce(
        (sum, count) => sum + count,
        0,
      ),
    }))),
  };
}

async function getOne(id) {
  const data = await prisma.city.findUnique({
    where: {
      id: parseInt(id),
    },
  });
  if (!data) return NoRecordFound("City");

  const counts = await Promise.all([
    prisma.employee.count({ where: { localCityId: data.id } }),
    prisma.employee.count({ where: { permCityId: data.id } }),
    prisma.party.count({ where: { cityId: data.id } }),
    prisma.partyBranch.count({ where: { cityId: data.id } }),
    prisma.bank.count({ where: { branchId: data.id } }),
    prisma.proformaInvoice.count({ where: { deliveryId: data.id } }),
    prisma.proformaInvoice.count({ where: { loadingId: data.id } }),
    prisma.orderEntry.count({ where: { deliveryId: data.id } }),
    prisma.orderEntry.count({ where: { loadingId: data.id } }),
    prisma.salesOrder.count({ where: { deliveryId: data.id } }),
    prisma.salesOrder.count({ where: { loadingId: data.id } }),
    prisma.salesDelivery.count({ where: { deliveryId: data.id } }),
    prisma.salesDelivery.count({ where: { loadingId: data.id } }),
    prisma.salesBillEntry.count({ where: { loadingId: data.id } }),
    prisma.salesBillEntry.count({ where: { deliveryId: data.id } }),
  ]);

  const childRecord = counts.reduce((sum, count) => sum + count, 0);

  return {
    statusCode: 0,
    data: {
      ...data,
      ...{
        childRecord,
      },
    },
  };
}

async function getSearch(req) {
  const { searchKey } = req.params;
  const { companyId, active } = req.query;
  const data = await prisma.city.findMany({
    where: {
      state: {
        country: {
          companyId: companyId ? parseInt(companyId) : undefined,
        },
      },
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
        {
          state: {
            name: {
              contains: searchKey,
            },
          },
        },
      ],
    },
    select: {
      name: true,
      code: true,
      active: true,
      id: true,
      state: {
        select: {
          name: true,
          country: {
            select: {
              name: true,
            },
          },
        },
      },
    },
  });
  return { statusCode: 0, data: data };
}

async function create(body) {
  const { name, code, state } = await body;
  const data = await prisma.city.create({
    data: {
      name,
      code,
      state: {
        connect: { id: parseInt(state) },
      },
    },
  });
  return { statusCode: 0, data };
}

async function update(id, body) {
  const { name, code, active, state } = await body;
  const dataFound = await prisma.city.findUnique({
    where: {
      id: parseInt(id),
    },
  });
  if (!dataFound) return NoRecordFound("City");
  const data = await prisma.city.update({
    where: {
      id: parseInt(id),
    },
    data: {
      name,
      code,
      active,
      state: {
        connect: { id: parseInt(state) },
      },
    },
  });
  return { statusCode: 0, data };
}

async function remove(id) {
  const data = await prisma.city.delete({
    where: {
      id: parseInt(id),
    },
  });
  return { statusCode: 0, data };
}

export { get, getOne, getSearch, create, update, remove };
