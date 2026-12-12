// Midnight at the start of today in Bangladesh, as a Date.
// Bangladesh is always UTC+6 (no daylight saving), so this works the same
// whatever time zone the server runs in.
const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

function startOfTodayInDhaka(now = Date.now()) {
  const dhakaTime = now + DHAKA_OFFSET_MS;
  const dhakaMidnight = Math.floor(dhakaTime / DAY_MS) * DAY_MS;
  return new Date(dhakaMidnight - DHAKA_OFFSET_MS);
}

module.exports = startOfTodayInDhaka;
