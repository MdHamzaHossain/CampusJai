// The event creator removes an added organizer.
const { findEventById } = require("../queries/eventQueries");
const { findOrganizer, deleteOrganizer } = require("../queries/organizerQueries");

async function removeOrganizer(eventId, requesterId, userId) {
  const event = await findEventById(Number(eventId));
  if (!event) throw new Error("Event not found");

  if (event.createdById !== Number(requesterId)) {
    throw new Error("Only the creator can remove organizers");
  }

  const row = await findOrganizer(event.id, Number(userId));
  if (!row) throw new Error("This person is not an organizer");

  return deleteOrganizer(event.id, Number(userId));
}

module.exports = removeOrganizer;
