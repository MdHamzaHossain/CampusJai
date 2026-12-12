// All database queries for the AdminAction table (the log of what admins did).
const prisma = require("../db/prisma");

async function insertAdminAction(data) {
  return prisma.adminAction.create({ data: data });
}

// The latest actions, newest first, with the admin's name
async function findRecentAdminActions(limit) {
  return prisma.adminAction.findMany({
    include: { admin: { select: { id: true, name: true } } },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit,
  });
}

module.exports = { insertAdminAction, findRecentAdminActions };
