// The event creator adds another organizer using their email.
// Organizers can edit the event and see its analytics.
const createNotification = require("./createNotification");
const { findEventById } = require("../queries/eventQueries");
const { findUserByEmail } = require("../queries/userQueries");
const { findOrganizer, insertOrganizer } = require("../queries/organizerQueries");

async function addOrganizer(eventId, requesterId, email) {
  const event = await findEventById(Number(eventId));
  if (!event) throw new Error("Event not found");

  if (event.createdById !== Number(requesterId)) {
    throw new Error("Only the creator can add organizers");
  }

  const user = await findUserByEmail((email || "").trim().toLowerCase());
  if (!user) throw new Error("No CampusJai account uses that email");

  const already = await findOrganizer(event.id, user.id);
  if (already || user.id === event.createdById) {
    throw new Error("This person is already an organizer");
  }

  const row = await insertOrganizer(event.id, user.id);

  await createNotification(user.id, {
    type: "ORGANIZER_ADDED",
    message: `You were added as an organizer of "${event.title}".`,
    eventId: event.id,
  });

  return row;
}

module.exports = addOrganizer;
