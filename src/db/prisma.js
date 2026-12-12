// One shared Prisma client for the whole app.
// Every query file imports this.
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

module.exports = prisma;
