// Every tag with how many events use it: [{ id, name, eventCount }]
const { findAllTagsWithCounts } = require("../queries/tagQueries");

async function getAllTags() {
  const tags = await findAllTagsWithCounts();
  return tags.map((tag) => ({
    id: tag.id,
    name: tag.name,
    eventCount: tag._count.events,
  }));
}

module.exports = getAllTags;
