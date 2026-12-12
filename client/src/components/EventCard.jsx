// One event in a list or in the day panel. Clicking it opens the event page.
import { Link } from "react-router-dom";
import { LuClock, LuMapPin, LuUsers } from "react-icons/lu";
import dayjs from "dayjs";
import { universityColor } from "../lib/colors.js";
import { formatEventDays } from "../lib/dates.js";

export default function EventCard({ event, role }) {
  return (
    <Link
      to={`/events/${event.id}`}
      className="event-card"
      style={{ "--uni-color": universityColor(event.universityId) }}
    >
      {role && <span className="role">{role}</span>}
      <h3>{event.title}</h3>
      {event.underReview && <span className="tag review" title="Several students reported this event. An admin will check it.">Under review</span>}
      <div className="meta">
        <span>
          <LuClock /> {formatEventDays(event)}, {dayjs(event.startDate).format("h:mm A")}
        </span>
        <span>
          <LuMapPin /> {event.location}
        </span>
        <span>
          <span className="dot" style={{ background: universityColor(event.universityId) }} />
          {event.university?.shortName}
        </span>
        {event._count && (
          <span>
            <LuUsers /> {event._count.subscriptions} going
          </span>
        )}
      </div>
      {event.tags?.length > 0 && (
        <div className="tags">
          {event.tags.map((link) => (
            <span key={link.tag.id} className="tag">
              {link.tag.name}
            </span>
          ))}
        </div>
      )}
    </Link>
  );
}
