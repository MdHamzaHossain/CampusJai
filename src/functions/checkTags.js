// Clean and check the tags of an event, before anything is saved.
// Returns the cleaned names without duplicates: ["AI", " ai ", "#Robotics"] -> ["ai", "robotics"]
const AppError = require("../errors/AppError");
const normalizeTag = require("./normalizeTag");
const { LIMITS } = require("../config/constants");

function checkTags(tagNames) {
  if (tagNames === undefined || tagNames === null) return [];
  if (!Array.isArray(tagNames) || tagNames.some((t) => typeof t !== "string")) {
    throw new AppError(400, "Tags must be a list of words");
  }

  const names = [];
  for (const raw of tagNames) {
    const name = normalizeTag(raw);
    if (name === "" || names.includes(name)) continue;
    if (Array.from(name).length > LIMITS.TAG) {
      throw new AppError(400, `Each tag must be ${LIMITS.TAG} characters or fewer`);
    }
    names.push(name);
  }
  if (names.length > LIMITS.TAGS_PER_EVENT) {
    throw new AppError(400, `An event can have at most ${LIMITS.TAGS_PER_EVENT} tags`);
  }
  return names;
}

module.exports = checkTags;
