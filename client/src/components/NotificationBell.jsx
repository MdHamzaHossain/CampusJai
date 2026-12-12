// The bell in the navbar with the list of in-app notifications.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import dayjs from "dayjs";
import {
  LuBell, LuPencil, LuCalendarX, LuAlarmClock, LuUserPlus, LuUsers, LuShieldCheck,
} from "react-icons/lu";
import { api } from "../lib/api.js";

const ICONS = {
  EVENT_UPDATED: <LuPencil />,
  EVENT_CANCELLED: <LuCalendarX />,
  REMINDER: <LuAlarmClock />,
  NEW_ATTENDEE: <LuUserPlus />,
  TEAM_JOINED: <LuUsers />,
  ORGANIZER_ADDED: <LuShieldCheck />,
};

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState({ notifications: [], unread: 0 });

  async function load() {
    try {
      setData(await api("/notifications"));
    } catch {
      // not important enough to show an error
    }
  }

  // load now, and check again every minute
  useEffect(() => {
    load();
    const timer = setInterval(load, 60000);
    return () => clearInterval(timer);
  }, []);

  async function markAllRead() {
    await api("/notifications/read", { method: "POST" });
    load();
  }

  return (
    <div className="bell">
      <button className="icon-btn" onClick={() => setOpen(!open)} aria-label="Notifications">
        <LuBell />
        {data.unread > 0 && <span className="count">{data.unread}</span>}
      </button>

      {open && (
        <div className="dropdown glass">
          <div className="dropdown-head">
            <h3>Notifications</h3>
            {data.unread > 0 && (
              <button className="clear-link" onClick={markAllRead}>Mark all read</button>
            )}
          </div>
          {data.notifications.length === 0 && <div className="empty">Nothing yet.</div>}
          {data.notifications.map((note) => (
            <Link
              key={note.id}
              to={note.eventId ? `/events/${note.eventId}` : "#"}
              className={"note" + (note.read ? "" : " unread")}
              onClick={() => setOpen(false)}
            >
              <span className="icon">{ICONS[note.type] || <LuBell />}</span>
              <span>
                {note.message}
                <small>{dayjs(note.createdAt).format("D MMM, h:mm A")}</small>
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
