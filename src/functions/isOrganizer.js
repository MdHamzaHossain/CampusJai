// Is this user an organizer of the event?
// The creator always is. Others are added with addOrganizer.
const prisma = require("../db/prisma");
const { findOrganizer } = require("../queries/organizerQueries");

async function isOrganizer(eventId, userId) {
  const event = await prisma.event.findUnique({ where: { id: Number(eventId) } });
  if (!event) return false;
  if (event.createdById === Number(userId)) return true;

  const row = await findOrganizer(Number(eventId), Number(userId));
  return row !== null;
}

module.exports = isOrganizer;
