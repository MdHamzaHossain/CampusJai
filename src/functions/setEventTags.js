// Give an event a new set of tags.
// Tags that do not exist yet are created. Old tags of the event are removed.
const normalizeTag = require("./normalizeTag");
const {
  findTagByName,
  insertTag,
  deleteTagsOfEvent,
  linkTagToEvent,
} = require("../queries/tagQueries");

async function setEventTags(eventId, tagNames) {
  // clean every name, drop empty ones, drop duplicates
  const names = [];
  for (const raw of tagNames || []) {
    const name = normalizeTag(raw);
    if (name !== "" && !names.includes(name)) names.push(name);
  }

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
