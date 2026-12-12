// Analytics for one event. Only its organizers can see this.
//
// Returns {
//   totalAttending: 12,
//   byUniversity: [{ name: "BUET", count: 7 }, ...]   biggest first
//   byDepartment: [{ name: "CSE", count: 5 }, ...]    biggest first
//   otherUniversityPercent: 58   (attendees not from the host university)
//   teamCount: 3
// }
const isOrganizer = require("./isOrganizer");
const { findEventById } = require("../queries/eventQueries");
const { findAttendees } = require("../queries/subscriptionQueries");
const { findTeamsOfEvent } = require("../queries/teamQueries");
const AppError = require("../errors/AppError");

// ["CSE", "EEE", "CSE"] -> [{ name: "CSE", count: 2 }, { name: "EEE", count: 1 }]
function countBy(names) {
  const counts = {};
  for (const name of names) {
    counts[name] = (counts[name] || 0) + 1;
  }
  return Object.entries(counts)
    .map(([name, count]) => ({ name: name, count: count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

async function getEventAnalytics(eventId, requesterId) {
  const event = await findEventById(Number(eventId));
  if (!event) throw new AppError(404, "Event not found");

  if (!(await isOrganizer(event.id, requesterId))) {
    throw new AppError(403, "Only organizers can see analytics");
  }

  const attendees = (await findAttendees(event.id)).map((row) => row.user);
  const teams = await findTeamsOfEvent(event.id);

  const fromOtherUniversities = attendees.filter((u) => u.universityId !== event.universityId).length;
  const otherUniversityPercent = attendees.length === 0
    ? 0
    : Math.round((fromOtherUniversities / attendees.length) * 100);

  return {
    totalAttending: attendees.length,
    byUniversity: countBy(attendees.map((u) => (u.university ? u.university.shortName : "Unknown"))),
    byDepartment: countBy(attendees.map((u) => u.department)),
    otherUniversityPercent: otherUniversityPercent,
    teamCount: teams.length,
  };
}

module.exports = getEventAnalytics;
