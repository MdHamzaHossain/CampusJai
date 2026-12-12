// Delete an event. Only the creator can do this.
// Attendees are told first, because their subscriptions are deleted with the event.
const notifyAttendees = require("./notifyAttendees");
const { findEventById, deleteEventById } = require("../queries/eventQueries");
const AppError = require("../errors/AppError");

async function deleteEvent(eventId, userId) {
  const event = await findEventById(Number(eventId));
  if (!event) throw new AppError(404, "Event not found");

  if (event.createdById !== Number(userId)) {
    throw new AppError(403, "Only the creator can delete this event");
  }

  await notifyAttendees(event.id, "EVENT_CANCELLED", `"${event.title}" has been cancelled.`);

  return deleteEventById(event.id);
}

module.exports = deleteEvent;
