// Start a team for an event. The student becomes the leader and first member.
// Rules: the event must use teams (maxTeamSize set), the student must be
// attending, and a student can be in only one team per event.
const prisma = require("../db/prisma");
const { findSubscription } = require("../queries/subscriptionQueries");
const { insertTeam, insertMember, findMembershipInEvent } = require("../queries/teamQueries");

async function createTeam(userId, eventId, name) {
  userId = Number(userId);
  eventId = Number(eventId);
  const teamName = (name || "").trim();
  if (teamName === "") throw new Error("Team name is required");

  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) throw new Error("Event not found");
  if (!event.maxTeamSize) throw new Error("This event does not use teams");

  const attending = await findSubscription(userId, eventId);
  if (!attending) throw new Error("Mark yourself as attending first");

  const already = await findMembershipInEvent(userId, eventId);
  if (already) throw new Error("You are already in a team for this event");

  const team = await insertTeam({ eventId: eventId, name: teamName, leaderId: userId });
  await insertMember(team.id, userId);
  return team;
}

module.exports = createTeam;
