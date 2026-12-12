// The "List" view: events grouped under their date.
import dayjs from "dayjs";
import { LuCalendarX } from "react-icons/lu";
import EventCard from "./EventCard.jsx";
import { toKey } from "../lib/dates.js";

// roleOf(event) -> small label shown on the card, e.g. "Organizing" (optional)
export default function EventList({ events, roleOf, emptyText = "No events match these filters." }) {
  if (events.length === 0) {
    return (
      <div className="empty">
        <LuCalendarX />
        <div>{emptyText}</div>
      </div>
    );
  }

  // group by start date
  const groups = [];
  for (const event of events) {
    const key = toKey(event.startDate);
    let group = groups.find((g) => g.key === key);
    if (!group) {
      group = { key: key, events: [] };
      groups.push(group);
    }
    group.events.push(event);
  }

  return (
    <div>
      {groups.map((group) => (
        <div key={group.key} className="list-group">
          <div className="list-date">
            <b>{dayjs(group.key).format("D")}</b>
            <span>{dayjs(group.key).format("dddd, MMMM YYYY")}</span>
          </div>
          {group.events.map((event) => (
            <EventCard key={event.id} event={event} role={roleOf ? roleOf(event) : null} />
          ))}
        </div>
      ))}
    </div>
  );
}
