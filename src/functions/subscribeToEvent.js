// Mark a user as attending an event.
// (Subscription = "I am attending", not a newsletter.)
// The organizers get a notification.
const createNotification = require("./createNotification");
const { findUserById } = require("../queries/userQueries");
const { findEventById } = require("../queries/eventQueries");
const { findSubscription, insertSubscription } = require("../queries/subscriptionQueries");
const AppError = require("../errors/AppError");

async function subscribeToEvent(userId, eventId) {
  const user = await findUserById(Number(userId));
  if (!user) throw new AppError(404, "User not found");

  const event = await findEventById(Number(eventId));
  if (!event) throw new AppError(404, "Event not found");

  const existing = await findSubscription(user.id, event.id);
  if (existing) throw new AppError(400, "Already subscribed to this event");

  const subscription = await insertSubscription(user.id, event.id);

  // tell the creator and every added organizer
  const organizerIds = [event.createdById, ...event.organizers.map((o) => o.userId)];
  const school = user.university ? user.university.shortName : "CampusJai";
  for (const organizerId of organizerIds) {
    await createNotification(organizerId, {
      type: "NEW_ATTENDEE",
      message: `${user.name} (${school}) is attending "${event.title}".`,
      eventId: event.id,
    });
  }

  return subscription;
}

module.exports = subscribeToEvent;
