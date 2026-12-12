// Join a team, if it still has space. The team leader is notified.
const createNotification = require("./createNotification");
const { findUserById } = require("../queries/userQueries");
const { findSubscription } = require("../queries/subscriptionQueries");
const { findTeamById, findMembershipInEvent, insertMember } = require("../queries/teamQueries");

async function joinTeam(userId, teamId) {
  userId = Number(userId);

  const team = await findTeamById(Number(teamId));
  if (!team) throw new Error("Team not found");

  const attending = await findSubscription(userId, team.eventId);
  if (!attending) throw new Error("Mark yourself as attending first");

  const already = await findMembershipInEvent(userId, team.eventId);
  if (already) throw new Error("You are already in a team for this event");

  if (team.members.length >= team.event.maxTeamSize) throw new Error("This team is full");

  const member = await insertMember(team.id, userId);

  const user = await findUserById(userId);
  await createNotification(team.leaderId, {
    type: "TEAM_JOINED",
    message: `${user.name} joined your team "${team.name}".`,
    eventId: team.eventId,
  });

  return member;
}

module.exports = joinTeam;
