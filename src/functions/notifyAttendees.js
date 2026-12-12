// Send the same notification to everyone attending an event.
const createNotification = require("./createNotification");
const { findAttendees } = require("../queries/subscriptionQueries");

async function notifyAttendees(eventId, type, message) {
  const attendees = await findAttendees(eventId);
  for (const row of attendees) {
    await createNotification(row.userId, { type, message, eventId });
  }
  return attendees.length;
}

module.exports = notifyAttendees;
