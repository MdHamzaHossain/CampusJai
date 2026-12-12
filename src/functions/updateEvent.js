// Edit an event. Any organizer can do this.
// changes can contain: title, description, location, startDate, endDate,
// registrationDeadline, maxTeamSize, tags
const checkEventDates = require("./checkEventDates");
const isOrganizer = require("./isOrganizer");
const setEventTags = require("./setEventTags");
const notifyAttendees = require("./notifyAttendees");
const { findEventById, updateEventById } = require("../queries/eventQueries");

async function updateEvent(eventId, userId, changes) {
  const event = await findEventById(Number(eventId));
  if (!event) throw new Error("Event not found");

  if (!(await isOrganizer(event.id, userId))) {
    throw new Error("Only organizers can edit this event");
  }

  const data = {};
  for (const field of ["title", "description", "location"]) {
    if (changes[field] !== undefined) {
      const value = String(changes[field]).trim();
      if (value === "") throw new Error(`${field} cannot be empty`);
      data[field] = value;
    }
  }

  // check the dates together, using the old value when one is not sent
  const pick = (field) => (changes[field] !== undefined ? changes[field] : event[field]);
  const dates = checkEventDates(pick("startDate"), pick("endDate"), pick("registrationDeadline"));
  data.startDate = dates.startDate;
  data.endDate = dates.endDate;
  data.registrationDeadline = dates.registrationDeadline;

  if (changes.maxTeamSize !== undefined) {
    data.maxTeamSize = changes.maxTeamSize ? Number(changes.maxTeamSize) : null;
  }

  const updated = await updateEventById(event.id, data);

  if (changes.tags !== undefined) {
    await setEventTags(event.id, changes.tags);
  }

  await notifyAttendees(event.id, "EVENT_UPDATED", `"${updated.title}" was updated. Check the new details.`);

  return updated;
}

module.exports = updateEvent;
