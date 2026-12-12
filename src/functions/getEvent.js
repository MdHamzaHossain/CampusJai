// One event with its creator, university, tags, organizers and attendee count.
const { findEventById } = require("../queries/eventQueries");

async function getEvent(eventId) {
  const event = await findEventById(Number(eventId));
  if (!event) throw new Error("Event not found");
  return event;
}

module.exports = getEvent;
