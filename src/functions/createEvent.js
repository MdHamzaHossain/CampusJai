// Create a new event.
// input: title, description, location, startDate, endDate (optional),
//        registrationDeadline (optional), tags (["ai", ...]),
//        maxTeamSize (optional - only for events with teams), createdById
const checkEventDates = require("./checkEventDates");
const checkTeamSize = require("./checkTeamSize");
const checkTags = require("./checkTags");
const cleanText = require("./cleanText");
const startOfTodayInDhaka = require("./startOfTodayInDhaka");
const { LIMITS } = require("../config/constants");
const setEventTags = require("./setEventTags");
const { insertEvent } = require("../queries/eventQueries");
const { findUserById } = require("../queries/userQueries");
const AppError = require("../errors/AppError");

async function createEvent(input, now = Date.now()) {
  // everything is checked before anything is saved
  const title = cleanText(input.title, "Title", LIMITS.TITLE);
  const description = cleanText(input.description, "Description", LIMITS.DESCRIPTION);
  const location = cleanText(input.location, "Location", LIMITS.LOCATION);

  const dates = checkEventDates(input.startDate, input.endDate, input.registrationDeadline, now);

  // past dates are blocked: anything before 00:00 today in Bangladesh,
  // whatever time zone the server is in
  if (dates.startDate < startOfTodayInDhaka(now)) {
    throw new AppError(400, "Event date cannot be in the past");
  }

  const maxTeamSize = checkTeamSize(input.maxTeamSize);
  const tags = checkTags(input.tags);

  const creator = await findUserById(Number(input.createdById));
  if (!creator) throw new AppError(404, "User not found");
  if (!creator.universityId) throw new AppError(403, "Only students can create events");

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

  await setEventTags(event.id, tags);
  return event;
}

module.exports = createEvent;
