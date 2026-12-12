// All database queries for the Tag and EventTag tables.
const prisma = require("../db/prisma");

async function findTagByName(name) {
  return prisma.tag.findUnique({ where: { name: name } });
}

async function insertTag(name) {
  return prisma.tag.create({ data: { name: name } });
}

async function findAllTagsWithCounts() {
  return prisma.tag.findMany({
    include: { _count: { select: { events: true } } },
    orderBy: { name: "asc" },
  });
}

async function deleteTagsOfEvent(eventId) {
  return prisma.eventTag.deleteMany({ where: { eventId: eventId } });
}

async function linkTagToEvent(eventId, tagId) {
  return prisma.eventTag.create({ data: { eventId: eventId, tagId: tagId } });
}

module.exports = {
  findTagByName,
  insertTag,
  findAllTagsWithCounts,
  deleteTagsOfEvent,
  linkTagToEvent,
};
