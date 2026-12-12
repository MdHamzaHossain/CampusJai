// All teams of an event with their leader and members.
const { findTeamsOfEvent } = require("../queries/teamQueries");

async function getEventTeams(eventId) {
  return findTeamsOfEvent(Number(eventId));
}

module.exports = getEventTeams;
