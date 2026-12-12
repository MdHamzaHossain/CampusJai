// Check the dates of an event. Throws an Error if something is wrong.
// Returns the dates as Date objects (or null).
// A date must be text or a number, and no more than LIMITS.EVENT_YEARS_AHEAD years ahead.
const AppError = require("../errors/AppError");
const { LIMITS } = require("../config/constants");

// "2026-12-20T10:00", a timestamp or a Date -> Date. Anything else (an object, true) -> Invalid Date
function toDate(value) {
  if (value instanceof Date) return new Date(value.getTime());
  if (typeof value !== "string" && typeof value !== "number") return new Date(NaN);
  return new Date(value);
}

function checkEventDates(startInput, endInput, deadlineInput, now = Date.now()) {
  if (!startInput) throw new AppError(400, "Event date is required");

  const startDate = toDate(startInput);
  if (isNaN(startDate)) throw new AppError(400, "Event date is not valid");
  const latest = new Date(now);
  latest.setUTCFullYear(latest.getUTCFullYear() + LIMITS.EVENT_YEARS_AHEAD);
  if (startDate > latest) {
    throw new AppError(400, `Event date must be within ${LIMITS.EVENT_YEARS_AHEAD} years`);
  }

  let endDate = null;
  if (endInput) {
    endDate = toDate(endInput);
    if (isNaN(endDate) || endDate < startDate) {
      throw new AppError(400, "End date must be after the start date");
    }
    if (endDate > latest) {
      throw new AppError(400, `Event date must be within ${LIMITS.EVENT_YEARS_AHEAD} years`);
    }
  }

  let registrationDeadline = null;
  if (deadlineInput) {
    registrationDeadline = toDate(deadlineInput);
    if (isNaN(registrationDeadline) || registrationDeadline > startDate) {
      throw new AppError(400, "Registration deadline must be before the event date");
    }
  }

  return { startDate, endDate, registrationDeadline };
}

module.exports = checkEventDates;
