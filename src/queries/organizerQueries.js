// All database queries for the EventOrganizer table.
const prisma = require("../db/prisma");

function key(eventId, userId) {
  return { eventId_userId: { eventId: eventId, userId: userId } };
}

async function insertOrganizer(eventId, userId) {
  return prisma.eventOrganizer.create({ data: { eventId: eventId, userId: userId } });
}

async function findOrganizer(eventId, userId) {
  return prisma.eventOrganizer.findUnique({ where: key(eventId, userId) });
}

async function deleteOrganizer(eventId, userId) {
  return prisma.eventOrganizer.delete({ where: key(eventId, userId) });
}

async function findOrganizersOfEvent(eventId) {
  return prisma.eventOrganizer.findMany({ where: { eventId: eventId } });
}

module.exports = { insertOrganizer, findOrganizer, deleteOrganizer, findOrganizersOfEvent };
