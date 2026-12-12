// Join a team, if it still has space. The team leader is notified.
const createNotification = require("./createNotification");
const { findUserById } = require("../queries/userQueries");
const { findSubscription } = require("../queries/subscriptionQueries");
const { findEventById } = require("../queries/eventQueries");
const { findTeamById, findMembershipInEvent, insertMember } = require("../queries/teamQueries");
const AppError = require("../errors/AppError");

async function joinTeam(userId, teamId) {
  userId = Number(userId);

  const team = await findTeamById(Number(teamId));
  if (!team) throw new AppError(404, "Team not found");
  // a hidden event (or one by a suspended student) takes no new members
  if (!(await findEventById(team.eventId))) throw new AppError(404, "Event not found");

  const attending = await findSubscription(userId, team.eventId);
  if (!attending) throw new AppError(400, "Mark yourself as attending first");

  const already = await findMembershipInEvent(userId, team.eventId);
  if (already) throw new AppError(400, "You are already in a team for this event");

  if (team.members.length >= team.event.maxTeamSize) throw new AppError(400, "This team is full");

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
