// National days and festivals in Bangladesh that fall on the same date every year.
// (Eid and Puja move every year, so they are not in this list.)
const FIXED_DAYS = {
  "02-14": "Pohela Falgun",
  "02-21": "Shaheed Dibosh",
  "03-26": "Independence Day",
  "04-14": "Pohela Boishakh",
  "05-01": "May Day",
  "12-16": "Victory Day",
  "12-25": "Christmas",
};

// dayKey = "YYYY-MM-DD" -> name of the day or null
export function holidayName(dayKey) {
  return FIXED_DAYS[dayKey.slice(5)] || null;
}
