// All database queries for the Report table.
const prisma = require("../db/prisma");

async function insertReport(data) {
  return prisma.report.create({ data: data });
}

async function findOpenReport(reporterId, targetType, targetId) {
  return prisma.report.findFirst({
    where: {
      reporterId: reporterId,
      targetType: targetType,
      targetId: targetId,
      status: "OPEN",
    },
  });
}

async function findOpenReports() {
  return prisma.report.findMany({
    where: { status: "OPEN" },
    include: { reporter: { select: { id: true, name: true, email: true } } },
    orderBy: { createdAt: "desc" },
  });
}

module.exports = { insertReport, findOpenReport, findOpenReports };
