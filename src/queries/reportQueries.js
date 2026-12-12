// All database queries for the Report table.
const prisma = require("../db/prisma");

const reporter = { select: { id: true, name: true, email: true } };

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

// Every open report, newest first
async function findOpenReports() {
  return prisma.report.findMany({
    where: { status: "OPEN" },
    include: { reporter: reporter },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
}

// The open reports about one item
async function findOpenReportsFor(targetType, targetId) {
  return prisma.report.findMany({
    where: { targetType: targetType, targetId: targetId, status: "OPEN" },
  });
}

// Closes the open reports about one item. Returns how many were closed:
// 0 means someone else closed them first.
async function closeOpenReports(targetType, targetId, data) {
  const result = await prisma.report.updateMany({
    where: { targetType: targetType, targetId: targetId, status: "OPEN" },
    data: { ...data, status: "CLOSED" },
  });
  return result.count;
}

// One row per (event, reporter) with an open report, for the given events
async function findOpenEventReporters(eventIds) {
  return prisma.report.groupBy({
    by: ["targetId", "reporterId"],
    where: { targetType: "EVENT", status: "OPEN", targetId: { in: eventIds } },
  });
}

module.exports = {
  insertReport,
  findOpenReport,
  findOpenReports,
  findOpenReportsFor,
  closeOpenReports,
  findOpenEventReporters,
};
