// Date helpers built on dayjs.
// A "day key" is a date written as "YYYY-MM-DD". We use it to group things by day.
import dayjs from "dayjs";

export const KEY_FORMAT = "YYYY-MM-DD";

export function toKey(date) {
  return dayjs(date).format(KEY_FORMAT);
}

export function todayKey() {
  return dayjs().format(KEY_FORMAT);
}

// The 42 days (6 weeks) shown on a month page, starting on Sunday
export function monthGrid(month) {
  const first = dayjs(month).startOf("month").startOf("week");
  return Array.from({ length: 42 }, (_, i) => first.add(i, "day"));
}

// First and last day shown on the month page (for API calls)
export function gridRange(month) {
  const days = monthGrid(month);
  return {
    from: days[0].startOf("day").toISOString(),
    to: days[41].endOf("day").toISOString(),
    fromKey: toKey(days[0]),
    toKey: toKey(days[41]),
  };
}

// Every day an event covers: one day, or start to end
export function eventDayKeys(event) {
  const start = dayjs(event.startDate).startOf("day");
  const end = dayjs(event.endDate || event.startDate).startOf("day");
  const keys = [];
  for (let d = start; !d.isAfter(end); d = d.add(1, "day")) keys.push(toKey(d));
  return keys;
}

// { "2026-11-20": [event, event], ... }
export function groupByDay(events) {
  const map = {};
  for (const event of events) {
    for (const key of eventDayKeys(event)) {
      if (!map[key]) map[key] = [];
      map[key].push(event);
    }
  }
  return map;
}

// Friday and Saturday are the weekend in Bangladesh
export function isWeekend(day) {
  const weekday = dayjs(day).day(); // 0 = Sunday
  return weekday === 5 || weekday === 6;
}

export function formatDateTime(date) {
  return dayjs(date).format("ddd D MMM YYYY, h:mm A");
}

export function formatDay(date) {
  return dayjs(date).format("ddd D MMM");
}

// "Thu 20 Nov" or "Thu 20 - Fri 21 Nov" for multi-day events
export function formatEventDays(event) {
  if (!event.endDate || toKey(event.endDate) === toKey(event.startDate)) {
    return formatDay(event.startDate);
  }
  return `${formatDay(event.startDate)} to ${formatDay(event.endDate)}`;
}
