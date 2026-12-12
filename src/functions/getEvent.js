// One event with its creator, university, tags, organizers and attendee count,
// and whether it is under review. Hidden events are "not found".
const markUnderReview = require("./markUnderReview");
const { findEventById } = require("../queries/eventQueries");
const AppError = require("../errors/AppError");

async function getEvent(eventId) {
  const event = await findEventById(Number(eventId));
  if (!event) throw new AppError(404, "Event not found");
  const [marked] = await markUnderReview([event]);
  return marked;
}

module.exports = getEvent;
