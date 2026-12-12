// All database queries for the Event table.
const prisma = require("../db/prisma");

// What we load together with an event in lists
const eventSummary = {
  creator: { select: { id: true, name: true } },
  university: { select: { id: true, name: true, shortName: true } },
  tags: { include: { tag: true } },
  _count: { select: { subscriptions: true } },
};

// Extra things we load on the event details page
const eventDetails = {
  ...eventSummary,
  creator: { select: { id: true, name: true, department: true } },
  organizers: {
    include: { user: { select: { id: true, name: true, email: true } } },
  },
};

const soonestFirst = { startDate: "asc" };

async function insertEvent(data) {
  return prisma.event.create({ data: data });
}

async function findEventById(id) {
  return prisma.event.findUnique({ where: { id: id }, include: eventDetails });
}

// where = a Prisma "where" object built by filterEvents
async function findEvents(where) {
  return prisma.event.findMany({
    where: where,
    include: eventSummary,
    orderBy: soonestFirst,
  });
}

async function findEventsCreatedBy(userId) {
  return findEvents({ createdById: userId });
}

async function findEventsOrganizedBy(userId) {
  return findEvents({ organizers: { some: { userId: userId } } });
}

async function updateEventById(id, data) {
  return prisma.event.update({ where: { id: id }, data: data });
}

async function deleteEventById(id) {
  return prisma.event.delete({ where: { id: id } });
}

module.exports = {
  eventSummary,
  insertEvent,
  findEventById,
  findEvents,
  findEventsCreatedBy,
  findEventsOrganizedBy,
  updateEventById,
  deleteEventById,
};
