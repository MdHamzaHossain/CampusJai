// The events a user is attending, soonest first.
const { findSubscriptionsOfUser } = require("../queries/subscriptionQueries");

async function getSubscribedEvents(userId) {
  const subscriptions = await findSubscriptionsOfUser(Number(userId));
  return subscriptions
    .map((sub) => sub.event)
    .sort((a, b) => a.startDate - b.startDate);
}

module.exports = getSubscribedEvents;
