import { NoRecordFound } from "../configs/Responses.js";

import { prisma } from "../lib/prisma.js";

async function get(req) {
  const { companyId, active } = req.query;
  const data = await prisma.PackingControlPanel.findMany({
    where: {
      active: active ? Boolean(active) : undefined,
    },

  });
  return {
    statusCode: 0,
    data: data.map((item) => ({
      ...item,
      childRecord: 0,
    })),
  };
}

async function getOne(id) {
  const data = await prisma.PackingControlPanel.findUnique({
    where: {
      id: parseInt(id),
    },
  });
  if (!data) return NoRecordFound("PackingControlPanel");
  const childRecord = 0;
  return { statusCode: 0, data: { ...data, ...{ childRecord } } };
}

async function getSearch(req) {
  const { searchKey } = req.params;
  const { companyId, active } = req.query;
  const data = await prisma.PackingControlPanel.findMany({
    where: {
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
  const { name, packingPercentage, deliveryPercentage } = await body;
  const data = await prisma.PackingControlPanel.create({
    data: {
      packingPercentage,
      deliveryPercentage
    },
  });
  return { statusCode: 0, data };
}

async function update(id, body) {
  const { packingPercentage, deliveryPercentage } = await body;
  const dataFound = await prisma.PackingControlPanel.findUnique({
    where: {
      id: parseInt(id),
    },
  });
  if (!dataFound) return NoRecordFound("PackingControlPanel");
  const data = await prisma.PackingControlPanel.update({
    where: {
      id: parseInt(id),
    },
    data: {
      packingPercentage,
      deliveryPercentage
    },
  });
  return { statusCode: 0, data };
}

async function remove(id) {
  const data = await prisma.PackingControlPanel.delete({
    where: {
      id: parseInt(id),
    },
  });
  return { statusCode: 0, data };
}

export { get, getOne, getSearch, create, update, remove };
