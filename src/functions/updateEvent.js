// Edit an event. Any organizer can do this.
// changes can contain: title, description, location, startDate, endDate,
// registrationDeadline, maxTeamSize, tags
const checkEventDates = require("./checkEventDates");
const checkTeamSize = require("./checkTeamSize");
const checkTags = require("./checkTags");
const cleanText = require("./cleanText");
const startOfTodayInDhaka = require("./startOfTodayInDhaka");
const { LIMITS } = require("../config/constants");
const isOrganizer = require("./isOrganizer");
const setEventTags = require("./setEventTags");
const notifyAttendees = require("./notifyAttendees");
const { findEventById, updateEventById } = require("../queries/eventQueries");
const AppError = require("../errors/AppError");

async function updateEvent(eventId, userId, changes, now = Date.now()) {
  const event = await findEventById(Number(eventId));
  if (!event) throw new AppError(404, "Event not found");

  if (!(await isOrganizer(event.id, userId))) {
    throw new AppError(403, "Only organizers can edit this event");
  }

  // everything is checked before anything is saved
  const data = {};
  const fields = { title: ["Title", LIMITS.TITLE], description: ["Description", LIMITS.DESCRIPTION], location: ["Location", LIMITS.LOCATION] };
  for (const [field, [label, max]] of Object.entries(fields)) {
    if (changes[field] !== undefined) data[field] = cleanText(changes[field], label, max);
  }

  // check the dates together, using the old value when one is not sent
  const pick = (field) => (changes[field] !== undefined ? changes[field] : event[field]);
  const dates = checkEventDates(pick("startDate"), pick("endDate"), pick("registrationDeadline"), now);
  // a new start date cannot be in the past (an event that already started can still be edited)
  if (changes.startDate !== undefined && dates.startDate < startOfTodayInDhaka(now)) {
    throw new AppError(400, "Event date cannot be in the past");
  }
  data.startDate = dates.startDate;
  data.endDate = dates.endDate;
  data.registrationDeadline = dates.registrationDeadline;

  if (changes.maxTeamSize !== undefined) data.maxTeamSize = checkTeamSize(changes.maxTeamSize);
  const tags = changes.tags !== undefined ? checkTags(changes.tags) : null;

  const updated = await updateEventById(event.id, data);

  if (tags) await setEventTags(event.id, tags);

  await notifyAttendees(event.id, "EVENT_UPDATED", `"${updated.title}" was updated. Check the new details.`);

  return updated;
}

module.exports = updateEvent;
