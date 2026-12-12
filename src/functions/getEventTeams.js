// All teams of an event with their leader and members.
// A hidden event (or one by a suspended student) is "not found", like its page.
const { findTeamsOfEvent } = require("../queries/teamQueries");
const { findEventById } = require("../queries/eventQueries");
const AppError = require("../errors/AppError");

async function getEventTeams(eventId) {
  const event = await findEventById(Number(eventId));
  if (!event) throw new AppError(404, "Event not found");
  return findTeamsOfEvent(event.id);
}

module.exports = getEventTeams;
