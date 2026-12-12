// Clean up a city typed by a user, so "dhaka", " DHAKA " and "Dhaka" are one city.
// "  cox's   bazar " -> "Cox's Bazar"
function normalizeCity(name) {
  return String(name ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase()
    .replace(/(^|\s)(\S)/g, (match, space, letter) => space + letter.toUpperCase());
}

module.exports = normalizeCity;
