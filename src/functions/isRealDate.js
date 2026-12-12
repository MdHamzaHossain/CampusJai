// "2027-02-28" -> true     "2027-02-30" or "2027-13-01" or "27-2-1" -> false
// Checks the format AND that the day exists on the calendar.
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isRealDate(text) {
  if (typeof text !== "string" || !DATE_PATTERN.test(text)) return false;
  const [year, month, day] = text.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

module.exports = isRealDate;
