// Data for the "My Events" page:
//   organizing -> events I created or was added to as an organizer
//   attending  -> events I said I will attend
const { findUserById } = require("../queries/userQueries");
const { findEventsCreatedBy, findEventsOrganizedBy } = require("../queries/eventQueries");
const getSubscribedEvents = require("./getSubscribedEvents");
const AppError = require("../errors/AppError");

async function getMyEvents(userId) {
  const user = await findUserById(Number(userId));
  if (!user) throw new AppError(404, "User not found");

  const created = await findEventsCreatedBy(user.id);
  const added = await findEventsOrganizedBy(user.id);

  // join the two lists and sort by date
  const organizing = [...created, ...added].sort((a, b) => a.startDate - b.startDate);
  const attending = await getSubscribedEvents(user.id);

  return { organizing: organizing, attending: attending };
}

module.exports = getMyEvents;
