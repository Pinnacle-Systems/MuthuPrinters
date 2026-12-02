import { prisma } from "../lib/prisma.js";

import { NoRecordFound } from '../configs/Responses.js';


async function get(req) {
    const { companyId, active } = req.query

    let data;
    data = await prisma.department.findMany({
        where: {
            companyId: companyId ? parseInt(companyId) : undefined,
            active: active ? Boolean(active) : undefined,
        },
        include: {
            _count: {
                select: {
                    doctor: true,
                    productionempPunch: true,
                    machines: true,
                    processes: true,
                    takenMachines: true,
                }
            }
        }
    });



    return {
        statusCode: 0, data: data = data.map(order => ({
            ...order,
            childRecord: Object.values(order?._count || {}).reduce((sum, count) => sum + count, 0)
        })),
    };
}



async function getmobile(req) {
    const { companyId, active } = req.query
    let data;
    data = await prisma.department.findMany({
        where: {
            companyId: companyId ? parseInt(companyId) : undefined,
            active: active ? Boolean(active) : undefined,
            isTaken: true
        },
        include: {
            _count: {
                select: {
                    doctor: true,
                    productionempPunch: true,
                    machines: true,
                    processes: true,
                    takenMachines: true,
                }
            }
        }
    });



    return {
        statusCode: 0, data: data = data.map(order => ({
            ...order,
            childRecord: Object.values(order?._count || {}).reduce((sum, count) => sum + count, 0)
        })),
    };
}



async function getOne(id) {
    const data = await prisma.department.findUnique({
        where: {
            id: parseInt(id)
        }
    })
    if (!data) return NoRecordFound("Department");

    const counts = await Promise.all([
        prisma.employee.count({ where: { departmentId: data.id } }),
        prisma.productionempPunch.count({ where: { departmentid: data.id } }),
        prisma.machine.count({ where: { departmentId: data.id } }),
        prisma.process.count({ where: { departmentId: data.id } }),
        prisma.takenmachines.count({ where: { departmentid: data.id } }),
    ]);

    const childRecord = counts.reduce((sum, count) => sum + count, 0);
    return { statusCode: 0, data: { ...data, ...{ childRecord } } };
}

async function getSearch(req) {
    const { companyId, active } = req.query
    const { searchKey } = req.params
    const data = await prisma.department.findMany({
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
    const { name, code, companyId, isTaken } = await body
    const data = await prisma.department.create(
        {
            data: {
                name, code, companyId: parseInt(companyId),
                isTaken: isTaken ? Boolean(isTaken) : false
            }
        }
    )
    return { statusCode: 0, data };
}

async function update(id, body) {
    const { name, code, active, isTaken } = await body
    const dataFound = await prisma.department.findUnique({
        where: {
            id: parseInt(id)
        }
    })
    if (!dataFound) return NoRecordFound("Department");
    const data = await prisma.department.update({
        where: {
            id: parseInt(id),
        },
        data:
        {
            name, code, active, isTaken: isTaken ? Boolean(isTaken) : false

        },
    })
    return { statusCode: 0, data };
};

async function remove(id) {
    const data = await prisma.department.delete({
        where: {
            id: parseInt(id)
        },
    })
    return { statusCode: 0, data };
}

export {
    get,
    getmobile,
    getOne,
    getSearch,
    create,
    update,
    remove
}
