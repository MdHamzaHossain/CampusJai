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

// One exam date with its university and who added it (for admins looking at reports)
async function findExamDateDetails(id) {
  return prisma.examDate.findUnique({
    where: { id: id },
    include: {
      university: { select: { shortName: true } },
      addedBy: { select: { id: true, name: true, email: true, role: true, suspendedAt: true } },
    },
  });
}

async function deleteExamDateById(id) {
  return prisma.examDate.delete({ where: { id: id } });
}

async function findExamDatesOfUniversity(universityId) {
  return prisma.examDate.findMany({
    where: { universityId: universityId },
    orderBy: { date: "asc" },
  });
}

// from / to are "YYYY-MM-DD" strings, so text comparison works
async function findExamDatesBetween(from, to, universityIds, cities = []) {
  const where = { date: { gte: from, lte: to } };
  if (universityIds && universityIds.length > 0) {
    where.universityId = { in: universityIds };
  }
  if (cities.length > 0) {
    where.university = { city: { in: cities } };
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
  findExamDateDetails,
  deleteExamDateById,
  findExamDatesOfUniversity,
  findExamDatesBetween,
};
