// The event creator removes an added organizer.
const { findEventById } = require("../queries/eventQueries");
const { findOrganizer, deleteOrganizer } = require("../queries/organizerQueries");
const AppError = require("../errors/AppError");

async function removeOrganizer(eventId, requesterId, userId) {
  const event = await findEventById(Number(eventId));
  if (!event) throw new AppError(404, "Event not found");

  if (event.createdById !== Number(requesterId)) {
    throw new AppError(403, "Only the creator can remove organizers");
  }

  const row = await findOrganizer(event.id, Number(userId));
  if (!row) throw new AppError(400, "This person is not an organizer");

  return deleteOrganizer(event.id, Number(userId));
}

module.exports = removeOrganizer;
