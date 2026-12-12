// Give an event a new set of tags.
// Tags that do not exist yet are created. Old tags of the event are removed.
const checkTags = require("./checkTags");
const {
  findTagByName,
  insertTag,
  deleteTagsOfEvent,
  linkTagToEvent,
} = require("../queries/tagQueries");

async function setEventTags(eventId, tagNames) {
  // clean every name, drop empty ones and duplicates, check the limits
  const names = checkTags(tagNames);

  await deleteTagsOfEvent(eventId);

  const tags = [];
  for (const name of names) {
    let tag = await findTagByName(name);
    if (!tag) tag = await insertTag(name);
    await linkTagToEvent(eventId, tag.id);
    tags.push(tag);
  }
  return tags;
}

module.exports = setEventTags;
