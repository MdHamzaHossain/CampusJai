// Home page: every event on a month calendar (or as a list), with filters.
import { useState } from "react";
import dayjs from "dayjs";
import { LuCalendarDays, LuList } from "react-icons/lu";
import CalendarMonth from "../components/CalendarMonth.jsx";
import DayStrip from "../components/DayStrip.jsx";
import DayPanel from "../components/DayPanel.jsx";
import EventChips from "../components/EventChips.jsx";
import ExamMarks from "../components/ExamMarks.jsx";
import EventList from "../components/EventList.jsx";
import FilterPanel, { EMPTY_FILTERS } from "../components/FilterPanel.jsx";
import Segmented from "../components/Segmented.jsx";
import { useFetch } from "../lib/useFetch.js";
import { toQuery } from "../lib/api.js";
import { gridRange, groupByDay, todayKey, toKey } from "../lib/dates.js";
import { universityColor } from "../lib/colors.js";

export default function AllEvents() {
  const [month, setMonth] = useState(dayjs());
  const [selectedKey, setSelectedKey] = useState(todayKey());
  const [view, setView] = useState("calendar");
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [showExams, setShowExams] = useState(true);

  const range = gridRange(month);

  // calendar view: events on the visible month. list view: everything from today on.
  const eventsPath =
    "/events" +
    toQuery({
      ...filters,
      from: view === "calendar" ? range.from : dayjs().startOf("day").toISOString(),
      to: view === "calendar" ? range.to : dayjs().add(2, "year").toISOString(),
    });
  const { data: events, error } = useFetch(eventsPath);

  const examsPath = showExams
    ? "/exams/calendar" + toQuery({ from: range.fromKey, to: range.toKey, universityIds: filters.universityIds, cities: filters.cities })
    : null;
  const { data: exams } = useFetch(examsPath);

  const byDay = groupByDay(events || []);
  const examsByDay = showExams ? exams || {} : {};

  function selectDay(key) {
    setSelectedKey(key);
    if (!dayjs(key).isSame(month, "month")) setMonth(dayjs(key));
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow">Inter-university event calendar</div>
          <h1>What's happening across campuses</h1>
          <p>Hackathons, seminars, cultural nights and matches from universities all over Bangladesh.</p>
        </div>
        <Segmented
          value={view}
          onChange={setView}
          options={[
            { value: "calendar", label: "Calendar", icon: <LuCalendarDays /> },
            { value: "list", label: "List", icon: <LuList /> },
          ]}
        />
      </div>

      {error && <div className="error-box">{error}</div>}

      <div className={view === "calendar" ? "calendar-layout" : "with-sidebar"}>
        <FilterPanel filters={filters} onChange={setFilters}>
          <label className="switch" style={{ marginTop: 8 }}>
            <input type="checkbox" checked={showExams} onChange={(e) => setShowExams(e.target.checked)} />
            Show university exam days
          </label>
        </FilterPanel>

        {view === "calendar" ? (
          <>
            <div>
              <DayStrip
                month={month}
                selectedKey={selectedKey}
                onSelect={selectDay}
                dotColors={(key) => (byDay[key] || []).map((e) => universityColor(e.universityId))}
              />
              <CalendarMonth
                month={month}
                onMonthChange={setMonth}
                selectedKey={selectedKey}
                onDayClick={setSelectedKey}
                cellClass={(day, key) => (examsByDay[key] ? "exam" : "")}
                renderDay={(day, key) => (
                  <>
                    <EventChips events={byDay[key]} />
                    <ExamMarks exams={examsByDay[key]} />
                  </>
                )}
              />
              <div className="legend">
                <span><i className="swatch" style={{ background: "var(--accent)" }} /> Today</span>
                <span><i className="swatch" style={{ background: "var(--exam)" }} /> University exams</span>
                <span><i className="swatch" style={{ background: "var(--weekend)", border: "1px solid var(--line)" }} /> Weekend (Fri, Sat)</span>
                <span>Event colour = host university</span>
              </div>
            </div>

            <div className="day-column">
              <DayPanel
                dayKey={selectedKey}
                events={byDay[selectedKey] || []}
                exams={examsByDay[selectedKey] || []}
                upcoming={(events || []).filter((e) => toKey(e.startDate) > selectedKey).slice(0, 3)}
                onPickDay={selectDay}
              />
            </div>
          </>
        ) : (
          <div className="glass panel">
            <h2 style={{ marginBottom: 16 }}>Upcoming events</h2>
            <EventList events={events || []} />
          </div>
        )}
      </div>
    </div>
  );
}
