// All database queries for the EventQuestion table.
const prisma = require("../db/prisma");

async function insertQuestion(data) {
  return prisma.eventQuestion.create({ data: data });
}

async function findQuestionById(id) {
  return prisma.eventQuestion.findUnique({ where: { id: id } });
}

// How many of this student's questions on this event are still unanswered
async function countUnansweredQuestions(eventId, askedById) {
  return prisma.eventQuestion.count({
    where: { eventId: eventId, askedById: askedById, answer: null },
  });
}

// Every question of an event, oldest first, with who asked (for organizers)
async function findQuestionsOfEvent(eventId) {
  return prisma.eventQuestion.findMany({
    where: { eventId: eventId },
    include: { askedBy: { select: { name: true, university: { select: { shortName: true } } } } },
    orderBy: { id: "asc" },
  });
}

// One student's questions on an event, oldest first
async function findQuestionsAskedBy(eventId, askedById) {
  return prisma.eventQuestion.findMany({
    where: { eventId: eventId, askedById: askedById },
    orderBy: { id: "asc" },
  });
}

// The FAQ of an event: answered questions an organizer added, in the order they were answered
async function findFaqOfEvent(eventId) {
  return prisma.eventQuestion.findMany({
    where: { eventId: eventId, inFaq: true, answer: { not: null } },
    orderBy: { answeredAt: "asc" },
  });
}

async function updateQuestion(id, data) {
  return prisma.eventQuestion.update({ where: { id: id }, data: data });
}

// Deletes a question only if it is still unanswered. Returns false if it was
// answered in the meantime (so an answer is never lost to a late delete).
async function deleteUnansweredQuestion(id) {
  const result = await prisma.eventQuestion.deleteMany({ where: { id: id, answer: null } });
  return result.count === 1;
}

async function deleteQuestionById(id) {
  return prisma.eventQuestion.delete({ where: { id: id } });
}

module.exports = {
  insertQuestion,
  findQuestionById,
  countUnansweredQuestions,
  findQuestionsOfEvent,
  findQuestionsAskedBy,
  findFaqOfEvent,
  updateQuestion,
  deleteUnansweredQuestion,
  deleteQuestionById,
};
