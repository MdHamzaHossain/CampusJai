// Start a team for an event. The student becomes the leader and first member.
// Rules: the event must use teams (maxTeamSize set), the student must be
// attending, and a student can be in only one team per event.
const { findEventById } = require("../queries/eventQueries");
const { findSubscription } = require("../queries/subscriptionQueries");
const { insertTeam, insertMember, findMembershipInEvent } = require("../queries/teamQueries");
const AppError = require("../errors/AppError");
const cleanText = require("./cleanText");
const { LIMITS } = require("../config/constants");

async function createTeam(userId, eventId, name) {
  userId = Number(userId);
  eventId = Number(eventId);
  const teamName = cleanText(name, "Team name", LIMITS.NAME);

  const event = await findEventById(eventId);
  if (!event) throw new AppError(404, "Event not found");
  if (!event.maxTeamSize) throw new AppError(400, "This event does not use teams");

  const attending = await findSubscription(userId, eventId);
  if (!attending) throw new AppError(400, "Mark yourself as attending first");

  const already = await findMembershipInEvent(userId, eventId);
  if (already) throw new AppError(400, "You are already in a team for this event");

  const team = await insertTeam({ eventId: eventId, name: teamName, leaderId: userId });
  await insertMember(team.id, userId);
  return team;
}

module.exports = createTeam;
