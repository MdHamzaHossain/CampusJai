// The panel on the right of a calendar: everything happening on the selected day.
import dayjs from "dayjs";
import { LuGraduationCap, LuCalendarCheck } from "react-icons/lu";
import EventCard from "./EventCard.jsx";
import ReportButton from "./ReportButton.jsx";
import { describeExam } from "./ExamMarks.jsx";
import { holidayName } from "../lib/holidays.js";
import { toKey } from "../lib/dates.js";

// upcoming: events after this day, shown when the day itself is free
export default function DayPanel({ dayKey, events = [], exams = [], roleOf, upcoming = [], onPickDay, children }) {
  const holiday = holidayName(dayKey);

  return (
    <div className="glass panel day-panel">
      <div className="eyebrow">{dayjs(dayKey).format("dddd")}</div>
      <h2>{dayjs(dayKey).format("D MMMM YYYY")}</h2>
      <div className="sub">
        {events.length === 0 ? "No events" : `${events.length} event${events.length > 1 ? "s" : ""}`}
        {holiday && ` · ${holiday}`}
      </div>

      {exams.map((exam) => (
        <div key={exam.id} className="exam-card">
          <LuGraduationCap />
          <span className="grow">{describeExam(exam)}</span>
          <ReportButton targetType="EXAM_DATE" targetId={exam.id} small />
        </div>
      ))}

      {events.map((event) => (
        <EventCard key={event.id} event={event} role={roleOf ? roleOf(event) : null} />
      ))}

      {events.length === 0 && exams.length === 0 && (
        <div className="empty">
          <LuCalendarCheck />
          <div>A free day.</div>
        </div>
      )}

      {events.length === 0 && upcoming.length > 0 && (
        <>
          <div className="eyebrow" style={{ margin: "6px 0 10px" }}>Coming up next</div>
          {upcoming.map((event) => (
            <div key={event.id} onClickCapture={() => onPickDay && onPickDay(toKey(event.startDate))}>
              <EventCard event={event} role={roleOf ? roleOf(event) : null} />
            </div>
          ))}
        </>
      )}

      {children}
    </div>
  );
}
