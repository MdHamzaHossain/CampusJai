// Find events using any mix of filters. Different filters are combined with AND.
//
// filters = {
//   search:        "robot"            (title or description)
//   tags:          ["ai", "workshop"]
//   tagMode:       "any" (default) or "all"
//   universityIds: [1, 2]             (events from any of these)
//   cities:        ["Dhaka"]          (events of universities in any of these cities)
//   from, to:      dates              (events that overlap this range)
// }
const normalizeTag = require("./normalizeTag");
const normalizeCity = require("./normalizeCity");
const markUnderReview = require("./markUnderReview");
const cleanText = require("./cleanText");
const AppError = require("../errors/AppError");
const { LIMITS } = require("../config/constants");
const { findEvents } = require("../queries/eventQueries");

async function filterEvents(filters = {}) {
  const conditions = [];

  // search
  const search = cleanText(filters.search, "Search", LIMITS.SEARCH, { required: false });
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

  // cities: an event belongs to the city of its university
  const cities = (filters.cities || []).map(normalizeCity).filter((c) => c !== "");
  if (cities.length > 0) {
    conditions.push({ university: { city: { in: cities } } });
  }

  // date range: the event starts before the range ends
  // and finishes (endDate, or startDate for one-day events) after the range starts
  if (filters.from && filters.to) {
    const from = new Date(filters.from);
    const to = new Date(filters.to);
    if (typeof filters.from !== "string" || typeof filters.to !== "string" || isNaN(from) || isNaN(to)) {
      throw new AppError(400, "The dates in the filter are not valid");
    }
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
  return markUnderReview(await findEvents({ AND: conditions }));
}

module.exports = filterEvents;
