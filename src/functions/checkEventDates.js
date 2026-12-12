// Check the dates of an event. Throws an Error if something is wrong.
// Returns the dates as Date objects (or null).
function checkEventDates(startInput, endInput, deadlineInput) {
  if (!startInput) throw new Error("Event date is required");

  const startDate = new Date(startInput);
  if (isNaN(startDate)) throw new Error("Event date is not valid");

  let endDate = null;
  if (endInput) {
    endDate = new Date(endInput);
    if (isNaN(endDate) || endDate < startDate) {
      throw new Error("End date must be after the start date");
    }
  }

  let registrationDeadline = null;
  if (deadlineInput) {
    registrationDeadline = new Date(deadlineInput);
    if (isNaN(registrationDeadline) || registrationDeadline > startDate) {
      throw new Error("Registration deadline must be before the event date");
    }
  }

  return { startDate, endDate, registrationDeadline };
}

module.exports = checkEventDates;
