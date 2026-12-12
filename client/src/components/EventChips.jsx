// The small coloured event labels inside a calendar day box.
// Shows up to `max` events, then "+2 more".
import { universityColor } from "../lib/colors.js";

// outlineIds: events shown as outlines instead of filled (e.g. "attending" on My Events)
export default function EventChips({ events, max = 3, outlineIds = [] }) {
  if (!events || events.length === 0) return null;
  const shown = events.slice(0, max);
  const hidden = events.length - shown.length;

  return (
    <>
      {shown.map((event) => {
        const color = universityColor(event.universityId);
        const outline = outlineIds.includes(event.id);
        return (
          <div
            key={event.id}
            className={"event-chip" + (outline ? " outline" : "")}
            style={outline ? { color: color } : { background: color }}
            title={`${event.title} (${event.university?.shortName || ""})`}
          >
            {event.title}
          </div>
        );
      })}
      {hidden > 0 && <div className="more">+{hidden} more</div>}
    </>
  );
}
