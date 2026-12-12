// One event: details, attend button, organizers, teams.
import { useState } from "react";
import dayjs from "dayjs";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  LuClock, LuMapPin, LuUsers, LuCalendarClock, LuChartPie, LuPencil, LuTrash2,
  LuCheck, LuUserPlus, LuX, LuLogOut,
} from "react-icons/lu";
import ReportButton from "../components/ReportButton.jsx";
import Questions from "../components/Questions.jsx";
import { useFetch } from "../lib/useFetch.js";
import { useAuth } from "../lib/auth.jsx";
import { api } from "../lib/api.js";
import { universityColor } from "../lib/colors.js";
import { formatDateTime, formatEventDays } from "../lib/dates.js";

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: event, error, reload } = useFetch(`/events/${id}`);
  const { data: teams, reload: reloadTeams } = useFetch(`/events/${id}/teams`);
  const [message, setMessage] = useState("");

  if (error) return <div className="page"><div className="error-box">{error}</div></div>;
  if (!event) return <div className="page"><div className="empty">Loading...</div></div>;

  const me = event.me || {};
  const color = universityColor(event.universityId);

  // run an API call, then refresh the page data (or show the error)
  async function run(action) {
    setMessage("");
    try {
      await action();
      reload();
      reloadTeams();
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function remove() {
    if (!window.confirm("Delete this event? Attendees will be told it was cancelled.")) return;
    await api(`/events/${id}`, { method: "DELETE" });
    navigate("/my-events");
  }

  return (
    <div className="page">
      <div className="two-col">
        <div className="stack">
          <div className="glass panel" style={{ "--uni-color": color }}>
            <div className="hero">
              <div className="date-block">
                <div className="m">{dayjs(event.startDate).format("MMM")}</div>
                <div className="d">{dayjs(event.startDate).format("D")}</div>
                <div className="w">{dayjs(event.startDate).format("dddd")}</div>
              </div>
              <div style={{ flex: 1 }}>
                <div className="eyebrow" style={{ color }}>{event.university.name}</div>
                <h1 style={{ margin: "6px 0 10px" }}>{event.title}</h1>
                <div className="chip-list">
                  {event.underReview && (
                    <span className="tag review" title="Several students reported this event. An admin will check it.">Under review</span>
                  )}
                  {event.tags.map((link) => (
                    <span key={link.tag.id} className="tag">{link.tag.name}</span>
                  ))}
                </div>
              </div>
            </div>

            <div className="facts">
              <div className="fact"><LuClock /><div><small>When</small>{formatEventDays(event)}, {dayjs(event.startDate).format("h:mm A")}</div></div>
              <div className="fact"><LuMapPin /><div><small>Where</small>{event.location}</div></div>
              <div className="fact"><LuCalendarClock /><div><small>Register by</small>{event.registrationDeadline ? formatDateTime(event.registrationDeadline) : "No deadline"}</div></div>
              <div className="fact"><LuUsers /><div><small>Going</small>{event._count.subscriptions} students</div></div>
            </div>

            <p style={{ whiteSpace: "pre-line", fontSize: 16 }}>{event.description}</p>

            {message && <div className="error-box">{message}</div>}

            <div className="actions" style={{ marginTop: 18 }}>
              {!user && <Link to="/login" className="btn btn-primary">Log in to attend</Link>}
              {user && !me.organizer && !me.attending && (
                <button className="btn btn-primary" onClick={() => run(() => api(`/events/${id}/subscribe`, { method: "POST" }))}>
                  <LuCheck /> I'm attending
                </button>
              )}
              {user && me.attending && (
                <button className="btn btn-ghost" onClick={() => run(() => api(`/events/${id}/subscribe`, { method: "DELETE" }))}>
                  <LuX /> Cancel attendance
                </button>
              )}
              {me.organizer && (
                <>
                  <Link to={`/events/${id}/edit`} className="btn btn-ghost"><LuPencil /> Edit</Link>
                  <Link to={`/events/${id}/analytics`} className="btn btn-ghost"><LuChartPie /> Analytics</Link>
                </>
              )}
              {me.creator && (
                <button className="btn btn-danger" onClick={remove}><LuTrash2 /> Delete</button>
              )}
              {user && !me.organizer && <ReportButton targetType="EVENT" targetId={event.id} />}
            </div>
          </div>

          {event.maxTeamSize && (
            <Teams event={event} teams={teams || []} me={me} user={user} run={run} />
          )}

          <Questions eventId={event.id} user={user} />
        </div>

        <Organizers event={event} me={me} run={run} />
      </div>
    </div>
  );
}

// ---------- organizers box ----------
function Organizers({ event, me, run }) {
  const [email, setEmail] = useState("");

  function add(e) {
    e.preventDefault();
    run(async () => {
      await api(`/events/${event.id}/organizers`, { method: "POST", body: { email } });
      setEmail("");
    });
  }

  return (
    <div className="glass panel sticky">
      <h3 style={{ marginBottom: 8 }}>Organizers</h3>
      <div className="person">
        <span className="avatar" style={{ background: universityColor(event.universityId) }}>
          {event.creator.name[0]}
        </span>
        <div className="grow">{event.creator.name}<small>Creator · {event.university.shortName}</small></div>
      </div>
      {event.organizers.map((o) => (
        <div key={o.userId} className="person">
          <span className="avatar" style={{ background: "var(--accent)" }}>{o.user.name[0]}</span>
          <div className="grow">{o.user.name}<small>{o.user.email}</small></div>
          {me.creator && (
            <button className="icon-btn" style={{ width: 30, height: 30 }} aria-label="Remove organizer"
              onClick={() => run(() => api(`/events/${event.id}/organizers/${o.userId}`, { method: "DELETE" }))}>
              <LuX />
            </button>
          )}
        </div>
      ))}

      {me.creator && (
        <form onSubmit={add} style={{ marginTop: 12 }}>
          <div className="field">
            <label htmlFor="org-email">Add an organizer by email</label>
            <input id="org-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="jane.roe@buet.ac.bd" required />
          </div>
          <button className="btn btn-ghost btn-small" type="submit"><LuUserPlus /> Add organizer</button>
          <p className="hint">Organizers can edit the event and see its analytics.</p>
        </form>
      )}
    </div>
  );
}

// ---------- teams box ----------
function Teams({ event, teams, me, user, run }) {
  const [name, setName] = useState("");
  const myTeam = user && teams.find((t) => t.members.some((m) => m.userId === user.id));

  function create(e) {
    e.preventDefault();
    run(async () => {
      await api(`/events/${event.id}/teams`, { method: "POST", body: { name } });
      setName("");
    });
  }

  return (
    <div className="glass panel">
      <div className="filter-head">
        <h2>Teams</h2>
        <span className="muted">Up to {event.maxTeamSize} per team · {teams.length} teams</span>
      </div>

      {teams.length === 0 && <div className="empty">No teams yet. Start the first one.</div>}

      {teams.map((team) => {
        const full = team.members.length >= event.maxTeamSize;
        const mine = myTeam && myTeam.id === team.id;
        return (
          <div key={team.id} className="team">
            <div className="team-head">
              <h3>{team.name}</h3>
              <div className="slots">
                {Array.from({ length: event.maxTeamSize }, (_, i) => (
                  <i key={i} className={i < team.members.length ? "filled" : ""} />
                ))}
              </div>
            </div>
            <div className="members">
              {team.members.map((m) => (
                <span key={m.userId} className="chip">
                  {m.user.name}{m.userId === team.leaderId && <span className="faint">leader</span>}
                </span>
              ))}
            </div>
            {mine && (
              <button className="btn btn-ghost btn-small" onClick={() => run(() => api(`/teams/${team.id}/leave`, { method: "POST" }))}>
                <LuLogOut /> Leave team
              </button>
            )}
            {!myTeam && me.attending && !full && (
              <button className="btn btn-primary btn-small" onClick={() => run(() => api(`/teams/${team.id}/join`, { method: "POST" }))}>
                Join team
              </button>
            )}
            {!myTeam && full && <span className="hint">Team is full</span>}
          </div>
        );
      })}

      {me.attending && !myTeam && (
        <form onSubmit={create} className="actions" style={{ marginTop: 12 }}>
          <input className="input" style={{ flex: 1, minWidth: 200 }} placeholder="New team name" value={name} onChange={(e) => setName(e.target.value)} required />
          <button className="btn btn-primary" type="submit">Create team</button>
        </form>
      )}
      {user && !me.attending && !me.organizer && (
        <p className="hint">Mark yourself as attending to create or join a team.</p>
      )}
    </div>
  );
}
