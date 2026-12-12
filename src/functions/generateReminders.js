// Create "starts soon" reminders for events the user is attending.
//
// There is no background job: this runs every time the user opens
// their notifications, which is simple and good enough for an MVP.
// Returns how many new reminders were created.
const createNotification = require("./createNotification");
const { findSubscriptionsOfUser } = require("../queries/subscriptionQueries");
const { findReminder } = require("../queries/notificationQueries");

const ONE_DAY = 24 * 60 * 60 * 1000;

async function generateReminders(userId, now = new Date()) {
  const subscriptions = await findSubscriptionsOfUser(Number(userId));
  let created = 0;

  for (const { event } of subscriptions) {
    const start = new Date(event.startDate);
    const startsWithinADay = start > now && start - now <= ONE_DAY;
    if (!startsWithinADay) continue;

    const already = await findReminder(Number(userId), event.id);
    if (already) continue;

    await createNotification(userId, {
      type: "REMINDER",
      message: `"${event.title}" starts within 24 hours at ${event.location}.`,
      eventId: event.id,
    });
    created++;
  }
  return created;
}

module.exports = generateReminders;
