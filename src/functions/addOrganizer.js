// The event creator adds another organizer using their email.
// Organizers can edit the event and see its analytics.
const createNotification = require("./createNotification");
const { findEventById } = require("../queries/eventQueries");
const { findUserByEmail } = require("../queries/userQueries");
const { findOrganizer, insertOrganizer } = require("../queries/organizerQueries");
const AppError = require("../errors/AppError");
const cleanText = require("./cleanText");
const { LIMITS } = require("../config/constants");

async function addOrganizer(eventId, requesterId, email) {
  const event = await findEventById(Number(eventId));
  if (!event) throw new AppError(404, "Event not found");

  if (event.createdById !== Number(requesterId)) {
    throw new AppError(403, "Only the creator can add organizers");
  }

  const user = await findUserByEmail(cleanText(email, "Email", LIMITS.EMAIL).toLowerCase());
  if (!user) throw new AppError(404, "No CampusJai account uses that email");

  const already = await findOrganizer(event.id, user.id);
  if (already || user.id === event.createdById) {
    throw new AppError(400, "This person is already an organizer");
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
