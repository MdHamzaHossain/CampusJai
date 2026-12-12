// All database queries for the University table.
const prisma = require("../db/prisma");

async function insertUniversity(data) {
  return prisma.university.create({ data: data });
}

async function findUniversityById(id) {
  return prisma.university.findUnique({ where: { id: id } });
}

async function findUniversityByDomain(emailDomain) {
  return prisma.university.findUnique({ where: { emailDomain: emailDomain } });
}

async function findAllUniversities() {
  return prisma.university.findMany({ orderBy: { shortName: "asc" } });
}

module.exports = {
  insertUniversity,
  findUniversityById,
  findUniversityByDomain,
  findAllUniversities,
};
