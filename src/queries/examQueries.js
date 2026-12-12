// All database queries for the ExamDate table.
const prisma = require("../db/prisma");

// Remove the saved dates for one university + scope + exam type
async function deleteExamDates(universityId, department, type) {
  return prisma.examDate.deleteMany({
    where: { universityId: universityId, department: department, type: type },
  });
}

async function insertExamDate(data) {
  return prisma.examDate.create({ data: data });
}

async function findExamDateById(id) {
  return prisma.examDate.findUnique({ where: { id: id } });
}

async function findExamDatesOfUniversity(universityId) {
  return prisma.examDate.findMany({
    where: { universityId: universityId },
    orderBy: { date: "asc" },
  });
}

// from / to are "YYYY-MM-DD" strings, so text comparison works
async function findExamDatesBetween(from, to, universityIds) {
  const where = { date: { gte: from, lte: to } };
  if (universityIds && universityIds.length > 0) {
    where.universityId = { in: universityIds };
  }
  return prisma.examDate.findMany({
    where: where,
    include: { university: { select: { id: true, shortName: true } } },
    orderBy: { date: "asc" },
  });
}

module.exports = {
  deleteExamDates,
  insertExamDate,
  findExamDateById,
  findExamDatesOfUniversity,
  findExamDatesBetween,
};
