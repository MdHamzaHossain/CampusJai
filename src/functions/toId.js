// Turn an id from the user ("12" in the address, 12 in JSON) into a number.
// Returns null for anything that is not a whole number from 1 to 2147483647
// (the largest id the database can hold), so callers can say "not found".
const MAX_ID = 2147483647;

function toId(value) {
  if (typeof value === "number") {
    return Number.isInteger(value) && value >= 1 && value <= MAX_ID ? value : null;
  }
  if (typeof value !== "string" || !/^[1-9][0-9]{0,9}$/.test(value)) return null;
  const id = Number(value);
  return id <= MAX_ID ? id : null;
}

module.exports = toId;
