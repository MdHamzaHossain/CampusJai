// My Events: events I organize and events I am attending.
// Calendar view (filled = organizing, outline = attending) or list view.
import { useState } from "react";
import dayjs from "dayjs";
import { Link } from "react-router-dom";
import { LuCalendarDays, LuList, LuPlus } from "react-icons/lu";
import CalendarMonth from "../components/CalendarMonth.jsx";
import DayPanel from "../components/DayPanel.jsx";
import EventChips from "../components/EventChips.jsx";
import EventList from "../components/EventList.jsx";
import Segmented from "../components/Segmented.jsx";
import { useFetch } from "../lib/useFetch.js";
import { groupByDay, todayKey, toKey } from "../lib/dates.js";

export default function MyEvents() {
  const [view, setView] = useState("calendar");
  const [month, setMonth] = useState(dayjs());
  const [selectedKey, setSelectedKey] = useState(todayKey());
  const { data, error } = useFetch("/my-events");

  const organizing = data ? data.organizing : [];
  const attending = data ? data.attending : [];

  // one list for the calendar (an event can be in both lists, so keep each once)
  const all = [...organizing];
  for (const event of attending) {
    if (!all.some((e) => e.id === event.id)) all.push(event);
  }
  const organizingIds = organizing.map((e) => e.id);
  const attendingOnlyIds = all.filter((e) => !organizingIds.includes(e.id)).map((e) => e.id);
  const byDay = groupByDay(all);
  const roleOf = (event) => (organizingIds.includes(event.id) ? "Organizing" : "Attending");

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow">Your calendar</div>
          <h1>My events</h1>
          <p>
            {organizing.length} organizing · {attending.length} attending
          </p>
        </div>
        <div className="actions">
          <Segmented
            value={view}
            onChange={setView}
            options={[
              { value: "calendar", label: "Calendar", icon: <LuCalendarDays /> },
              { value: "list", label: "List", icon: <LuList /> },
            ]}
          />
          <Link to="/events/new" className="btn btn-primary">
            <LuPlus /> New event
          </Link>
        </div>
      </div>

      {error && <div className="error-box">{error}</div>}

      {view === "calendar" ? (
        <div className="two-col">
          <div>
            <CalendarMonth
              month={month}
              onMonthChange={setMonth}
              selectedKey={selectedKey}
              onDayClick={setSelectedKey}
              renderDay={(day, key) => <EventChips events={byDay[key]} outlineIds={attendingOnlyIds} />}
            />
            <div className="legend">
              <span><i className="swatch" style={{ background: "var(--brand)" }} /> Organizing</span>
              <span><i className="swatch" style={{ border: "2px solid var(--brand)" }} /> Attending</span>
            </div>
          </div>
          <div className="sticky">
            <DayPanel
              dayKey={selectedKey}
              events={byDay[selectedKey] || []}
              roleOf={roleOf}
              upcoming={all.filter((e) => toKey(e.startDate) > selectedKey).sort((a, b) => new Date(a.startDate) - new Date(b.startDate)).slice(0, 3)}
              onPickDay={(key) => { setSelectedKey(key); setMonth(dayjs(key)); }}
            />
          </div>
        </div>
      ) : (
        <div className="halves">
          <div className="glass panel">
            <h2 style={{ marginBottom: 16 }}>Organizing</h2>
            <EventList events={organizing} emptyText="You are not organizing any events yet." />
          </div>
          <div className="glass panel">
            <h2 style={{ marginBottom: 16 }}>Attending</h2>
            <EventList events={attending} emptyText="You are not attending any events yet." />
          </div>
        </div>
      )}
    </div>
  );
}
