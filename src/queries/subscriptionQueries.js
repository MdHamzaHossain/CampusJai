// All database queries for the EventSubscription table.
// A subscription means "this user is attending this event".
const prisma = require("../db/prisma");
const { eventSummary, visible } = require("./eventQueries");

function key(userId, eventId) {
  return { userId_eventId: { userId: userId, eventId: eventId } };
}

async function insertSubscription(userId, eventId) {
  return prisma.eventSubscription.create({ data: { userId: userId, eventId: eventId } });
}

async function findSubscription(userId, eventId) {
  return prisma.eventSubscription.findUnique({ where: key(userId, eventId) });
}

async function deleteSubscription(userId, eventId) {
  return prisma.eventSubscription.delete({ where: key(userId, eventId) });
}

// Subscription rows with the full event inside each row
async function findSubscriptionsOfUser(userId) {
  return prisma.eventSubscription.findMany({
    where: { userId: userId, event: visible },
    include: { event: { include: eventSummary } },
  });
}

// Everyone attending an event, with their university and department
async function findAttendees(eventId) {
  return prisma.eventSubscription.findMany({
    where: { eventId: eventId },
    include: {
      user: {
        select: { id: true, name: true, department: true, universityId: true, university: true },
      },
    },
  });
}

module.exports = {
  insertSubscription,
  findSubscription,
  deleteSubscription,
  findSubscriptionsOfUser,
  findAttendees,
};
