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

// Events everyone can see: not hidden by an admin, and the creator is not suspended.
// Every lookup below uses this, so a hidden event is "not found" everywhere.
const visible = { hiddenAt: null, creator: { suspendedAt: null } };

async function insertEvent(data) {
  return prisma.event.create({ data: data });
}

async function findEventById(id) {
  return prisma.event.findFirst({ where: { id: id, ...visible }, include: eventDetails });
}

// Any event, even a hidden one (for admins looking at reports)
async function findAnyEventById(id) {
  return prisma.event.findUnique({
    where: { id: id },
    include: { creator: { select: { id: true, name: true, email: true, role: true, suspendedAt: true } } },
  });
}

// where = a Prisma "where" object built by filterEvents
async function findEvents(where) {
  return prisma.event.findMany({
    where: { AND: [where, visible] },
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

async function hideEventById(id, when) {
  return prisma.event.update({ where: { id: id }, data: { hiddenAt: when } });
}

// Shows a hidden event again. Returns false if it was not hidden (or someone else unhid it first).
async function unhideEventById(id) {
  const result = await prisma.event.updateMany({
    where: { id: id, hiddenAt: { not: null } },
    data: { hiddenAt: null },
  });
  return result.count === 1;
}

// Events an admin hid, most recently hidden first
async function findHiddenEvents() {
  return prisma.event.findMany({
    where: { hiddenAt: { not: null } },
    include: { creator: { select: { id: true, name: true, email: true } } },
    orderBy: { hiddenAt: "desc" },
  });
}

async function deleteEventById(id) {
  return prisma.event.delete({ where: { id: id } });
}

module.exports = {
  eventSummary,
  visible,
  findAnyEventById,
  hideEventById,
  unhideEventById,
  findHiddenEvents,
  insertEvent,
  findEventById,
  findEvents,
  findEventsCreatedBy,
  findEventsOrganizedBy,
  updateEventById,
  deleteEventById,
};
