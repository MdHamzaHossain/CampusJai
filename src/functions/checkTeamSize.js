// Check the team size of an event. Empty (null, "", 0) means "no teams".
// Otherwise it must be a whole number from 2 to LIMITS.TEAM_SIZE_MAX.
//   checkTeamSize("4") -> 4      checkTeamSize("") -> null      checkTeamSize("abc") -> error
const AppError = require("../errors/AppError");
const { LIMITS } = require("../config/constants");

function checkTeamSize(value) {
  if (value === undefined || value === null || value === "" || value === 0) return null;

  const size = typeof value === "string" && /^\d+$/.test(value.trim()) ? Number(value) : value;
  if (!Number.isInteger(size) || size < 2 || size > LIMITS.TEAM_SIZE_MAX) {
    throw new AppError(400, `Team size must be a whole number from 2 to ${LIMITS.TEAM_SIZE_MAX}`);
  }
  return size;
}

module.exports = checkTeamSize;
