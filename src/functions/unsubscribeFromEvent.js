// Stop attending an event. If the student was in a team for it, they leave the team too.
const leaveTeam = require("./leaveTeam");
const { findSubscription, deleteSubscription } = require("../queries/subscriptionQueries");
const { findMembershipInEvent } = require("../queries/teamQueries");
const AppError = require("../errors/AppError");

async function unsubscribeFromEvent(userId, eventId) {
  userId = Number(userId);
  eventId = Number(eventId);

  const existing = await findSubscription(userId, eventId);
  if (!existing) throw new AppError(400, "You are not subscribed to this event");

  const membership = await findMembershipInEvent(userId, eventId);
  if (membership) await leaveTeam(userId, membership.teamId);

  return deleteSubscription(userId, eventId);
}

module.exports = unsubscribeFromEvent;
