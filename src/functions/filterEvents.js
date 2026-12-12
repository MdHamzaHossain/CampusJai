// Find events using any mix of filters. Different filters are combined with AND.
//
// filters = {
//   search:        "robot"            (title or description)
//   tags:          ["ai", "workshop"]
//   tagMode:       "any" (default) or "all"
//   universityIds: [1, 2]             (events from any of these)
//   from, to:      dates              (events that overlap this range)
// }
const normalizeTag = require("./normalizeTag");
const { findEvents } = require("../queries/eventQueries");

async function filterEvents(filters = {}) {
  const conditions = [];

  // search
  const search = (filters.search || "").trim();
  if (search !== "") {
    conditions.push({
      OR: [{ title: { contains: search } }, { description: { contains: search } }],
    });
  }

  // tags
  const tags = (filters.tags || []).map(normalizeTag).filter((t) => t !== "");
  if (tags.length > 0) {
    if (filters.tagMode === "all") {
      // one condition per tag: the event must have every tag
      for (const name of tags) {
        conditions.push({ tags: { some: { tag: { name: name } } } });
      }
    } else {
      conditions.push({ tags: { some: { tag: { name: { in: tags } } } } });
    }
  }

  // universities
  const universityIds = (filters.universityIds || []).map(Number);
  if (universityIds.length > 0) {
    conditions.push({ universityId: { in: universityIds } });
  }

  // date range: the event starts before the range ends
  // and finishes (endDate, or startDate for one-day events) after the range starts
  if (filters.from && filters.to) {
    const from = new Date(filters.from);
    const to = new Date(filters.to);
    conditions.push({ startDate: { lte: to } });
    conditions.push({
      OR: [
        { endDate: { gte: from } },
        { AND: [{ endDate: null }, { startDate: { gte: from } }] },
      ],
    });
  }

  // SQLite "contains" only ignores case for plain English letters,
  // which is what we need here.
  return findEvents({ AND: conditions });
}

module.exports = filterEvents;
