// Admin page: reports from students, grouped by the reported item.
// For each item the admin can dismiss the reports, hide the item, or suspend
// the student who posted it. Hidden events and suspended students can be brought
// back. Every decision is logged at the bottom.
import { useState } from "react";
import { Link } from "react-router-dom";
import dayjs from "dayjs";
import { LuShield, LuFlag } from "react-icons/lu";
import { useFetch } from "../lib/useFetch.js";
import { api } from "../lib/api.js";

const CONFIRM = {
  DISMISS: "Close these reports and keep the item?",
  HIDE: "Hide this item from everyone? Reporters, the poster and attendees will be told.",
  SUSPEND: "Suspend the student who posted this? They will be logged out and all their events hidden.",
};

const LABEL = {
  DISMISS: "dismissed reports on",
  HIDE: "hid",
  SUSPEND: "suspended the poster of",
  UNHIDE: "unhid",
  UNSUSPEND: "unsuspended",
};
const NOUN = { EVENT: "event", EXAM_DATE: "exam date", USER: "student" };

export default function Admin() {
  const { data: items, error, reload } = useFetch("/admin/reports");
  const { data: actions, reload: reloadActions } = useFetch("/admin/actions");
  const { data: moderated, reload: reloadModerated } = useFetch("/admin/moderated");
  const [notes, setNotes] = useState({});
  const [message, setMessage] = useState("");

  async function resolve(item, action) {
    if (!window.confirm(CONFIRM[action])) return;
    const key = item.targetType + ":" + item.targetId;
    try {
      await api("/admin/reports/resolve", {
        method: "POST",
        body: { targetType: item.targetType, targetId: item.targetId, action, note: notes[key] || "" },
      });
      setMessage("");
    } catch (err) {
      setMessage(err.message);
    }
    reload();
    reloadActions();
    reloadModerated();
  }

  // bring back a hidden event or a suspended student
  async function undo(path, question) {
    if (!window.confirm(question)) return;
    try {
      await api(path, { method: "POST", body: {} });
      setMessage("");
    } catch (err) {
      setMessage(err.message);
    }
    reloadModerated();
    reloadActions();
  }

  return (
    <div className="page" style={{ maxWidth: 820 }}>
      <div className="page-head">
        <div>
          <div className="eyebrow">CampusJai admin</div>
          <h1>Reports</h1>
          <p>Each decision closes every open report on that item and tells the reporters.</p>
        </div>
      </div>

      {(error || message) && <div className="error-box">{error || message}</div>}

      {items && items.length === 0 && (
        <div className="glass panel">
          <div className="empty">
            <LuShield />
            <h2 style={{ margin: "6px 0" }}>No open reports</h2>
          </div>
        </div>
      )}

      <div className="stack">
        {items?.map((item) => {
          const key = item.targetType + ":" + item.targetId;
          return (
            <div key={key} className="glass panel">
              <Target item={item} />
              <ul>
                {item.reports.map((r) => (
                  <li key={r.id}>
                    <b>{r.reporter.name}</b> ({dayjs(r.createdAt).format("D MMM, h:mm A")}): {r.reason}
                  </li>
                ))}
              </ul>
              <input
                placeholder="Note for the log (optional)"
                value={notes[key] || ""}
                onChange={(e) => setNotes({ ...notes, [key]: e.target.value })}
              />
              <div className="chip-list" style={{ marginTop: 10 }}>
                <button className="btn btn-ghost btn-small" onClick={() => resolve(item, "DISMISS")}>Dismiss</button>
                {item.target && (
                  <button className="btn btn-danger btn-small" onClick={() => resolve(item, "HIDE")}>
                    {item.targetType === "EVENT" ? "Hide event" : "Remove exam date"}
                  </button>
                )}
                {item.target && (
                  <button className="btn btn-danger btn-small" onClick={() => resolve(item, "SUSPEND")}>Suspend poster</button>
                )}
              </div>
            </div>
          );
        })}

        {(moderated?.hiddenEvents.length > 0 || moderated?.suspendedUsers.length > 0) && (
          <div className="glass panel">
            <h2>Hidden and suspended</h2>
            <ul>
              {moderated.hiddenEvents.map((e) => (
                <li key={"e" + e.id}>
                  Event <b>{e.title}</b> by {e.creator.name}, hidden {dayjs(e.hiddenAt).format("D MMM")}{" "}
                  <button className="btn btn-ghost btn-small" onClick={() => undo(`/admin/events/${e.id}/unhide`, `Show "${e.title}" again?`)}>
                    Unhide
                  </button>
                </li>
              ))}
              {moderated.suspendedUsers.map((u) => (
                <li key={"u" + u.id}>
                  <b>{u.name}</b> ({u.email}), suspended {dayjs(u.suspendedAt).format("D MMM")}{" "}
                  <button className="btn btn-ghost btn-small" onClick={() => undo(`/admin/users/${u.id}/unsuspend`, `Let ${u.name} log in again? Their events come back too.`)}>
                    Unsuspend
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {actions?.length > 0 && (
          <div className="glass panel">
            <h2>Recent decisions</h2>
            <ul>
              {actions.map((a) => (
                <li key={a.id}>
                  {dayjs(a.createdAt).format("D MMM, h:mm A")}: <b>{a.admin.name}</b> {LABEL[a.action]} {NOUN[a.targetType]} #{a.targetId}
                  {a.note && <span className="muted"> ({a.note})</span>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

// What was reported, and who posted it
function Target({ item }) {
  const t = item.target;
  const count = (
    <span className="chip"><LuFlag /> {item.reporterCount} {item.reporterCount === 1 ? "student" : "students"}</span>
  );
  if (!t) {
    return <h3>{count} This item was deleted</h3>;
  }
  if (item.targetType === "EVENT") {
    return (
      <h3>
        {count} Event: {t.hidden ? t.title : <Link to={`/events/${item.targetId}`}>{t.title}</Link>}
        <div className="muted" style={{ fontSize: 13, fontWeight: 400 }}>
          {dayjs(t.startDate).format("D MMM YYYY")}, posted by {t.creator.name} ({t.creator.email})
          {t.creator.suspended && " · suspended"}
          {t.hidden && " · hidden"}
        </div>
      </h3>
    );
  }
  return (
    <h3>
      {count} Exam date: {t.university} {t.type.toLowerCase()} on {t.date}
      <div className="muted" style={{ fontSize: 13, fontWeight: 400 }}>
        {t.department || "Whole university"}, added by {t.addedBy.name} ({t.addedBy.email})
        {t.addedBy.suspended && " · suspended"}
      </div>
    </h3>
  );
}
