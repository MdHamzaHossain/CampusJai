// Create a new event.
// input: title, description, location, startDate, endDate (optional),
//        registrationDeadline (optional), tags (["ai", ...]),
//        maxTeamSize (optional - only for events with teams), createdById
const checkEventDates = require("./checkEventDates");
const setEventTags = require("./setEventTags");
const { insertEvent } = require("../queries/eventQueries");
const { findUserById } = require("../queries/userQueries");

async function createEvent(input) {
  const title = (input.title || "").trim();
  const description = (input.description || "").trim();
  const location = (input.location || "").trim();

  if (title === "") throw new Error("Title is required");
  if (description === "") throw new Error("Description is required");
  if (location === "") throw new Error("Location is required");

  const dates = checkEventDates(input.startDate, input.endDate, input.registrationDeadline);

  // past dates are blocked (anything before today 00:00)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (dates.startDate < today) throw new Error("Event date cannot be in the past");

  let maxTeamSize = null;
  if (input.maxTeamSize) {
    maxTeamSize = Number(input.maxTeamSize);
    if (maxTeamSize < 2) throw new Error("Team size must be at least 2");
  }

  const creator = await findUserById(Number(input.createdById));
  if (!creator) throw new Error("User not found");
  if (!creator.universityId) throw new Error("Only students can create events");

  const event = await insertEvent({
    title: title,
    description: description,
    location: location,
    startDate: dates.startDate,
    endDate: dates.endDate,
    registrationDeadline: dates.registrationDeadline,
    maxTeamSize: maxTeamSize,
    createdById: creator.id,
    universityId: creator.universityId,
  });

  await setEventTags(event.id, input.tags || []);
  return event;
}

module.exports = createEvent;
