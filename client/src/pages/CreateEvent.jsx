// New event, in two steps:
//   1. pick a date on the calendar (exam days of universities are marked)
//   2. fill in the details
import { useState } from "react";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";
import { LuArrowLeft, LuGraduationCap, LuTriangleAlert } from "react-icons/lu";
import CalendarMonth from "../components/CalendarMonth.jsx";
import ExamMarks, { describeExam } from "../components/ExamMarks.jsx";
import ChipSelect from "../components/ChipSelect.jsx";
import EventForm, { formToEvent } from "../components/EventForm.jsx";
import { useFetch } from "../lib/useFetch.js";
import { api, toQuery } from "../lib/api.js";
import { gridRange, todayKey } from "../lib/dates.js";
import { universityColor } from "../lib/colors.js";

const EMPTY_FORM = {
  title: "", description: "", location: "", date: "", time: "10:00",
  hasEndDate: false, endDate: "", deadline: "", tags: [], hasTeams: false, maxTeamSize: 4,
};

export default function CreateEvent() {
  const navigate = useNavigate();
  const [month, setMonth] = useState(dayjs());
  const [universityIds, setUniversityIds] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");

  const range = gridRange(month);
  const { data: universities } = useFetch("/universities");
  const { data: exams } = useFetch(
    "/exams/calendar" + toQuery({ from: range.fromKey, to: range.toKey, universityIds })
  );
  const examsByDay = exams || {};

  const step = form.date ? 2 : 1;
  const today = todayKey();
  const examsOnPickedDay = examsByDay[form.date] || [];

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      const event = await api("/events", { method: "POST", body: formToEvent(form) });
      navigate(`/events/${event.id}`);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow">New event</div>
          <h1>{step === 1 ? "Pick a day" : "Tell people about it"}</h1>
          <p>
            {step === 1
              ? "Red days are exam days at other universities. Pick a free day so more students can come."
              : "Fill in the details. You can edit them later."}
          </p>
        </div>
        <div className="steps">
          <span className={"step" + (step >= 1 ? " on" : "")}><b>1</b> Date</span>
          <span className="step-line" />
          <span className={"step" + (step >= 2 ? " on" : "")}><b>2</b> Details</span>
        </div>
      </div>

      {step === 1 ? (
        <div className="with-sidebar">
          <aside className="glass panel sticky">
            <h3 style={{ marginBottom: 6 }}>Exam days of</h3>
            <p className="hint" style={{ marginTop: 0 }}>
              {universityIds.length === 0 ? "Showing every university." : "Showing only the selected universities."}
            </p>
            <ChipSelect
              items={(universities || []).map((u) => ({ value: u.id, label: u.shortName, color: universityColor(u.id) }))}
              selected={universityIds}
              onChange={setUniversityIds}
            />
          </aside>

          <div>
            <CalendarMonth
              month={month}
              onMonthChange={setMonth}
              isDisabled={(day) => day.format("YYYY-MM-DD") < today}
              onDayClick={(key) => setForm({ ...form, date: key })}
              cellClass={(day, key) => (examsByDay[key] ? "exam" : "")}
              renderDay={(day, key) => <ExamMarks exams={examsByDay[key]} />}
            />
            <div className="legend">
              <span><i className="swatch" style={{ background: "var(--exam)" }} /> Exam days (you can still pick them)</span>
              <span><i className="swatch" style={{ background: "var(--line)" }} /> Past days are blocked</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="two-col">
          <div className="glass panel">
            <div className="picked-date">
              <button className="icon-btn" onClick={() => setForm({ ...form, date: "" })} aria-label="Pick another date">
                <LuArrowLeft />
              </button>
              <div>
                <div className="hint">Event date</div>
                <b>{dayjs(form.date).format("dddd, D MMMM YYYY")}</b>
              </div>
            </div>
            <EventForm values={form} onChange={setForm} onSubmit={submit} submitLabel="Publish event" error={error} />
          </div>

          <div className="glass panel sticky">
            <h3 style={{ marginBottom: 10 }}>On this day</h3>
            {examsOnPickedDay.length === 0 ? (
              <div className="success-box">No university has exams that day. Good pick.</div>
            ) : (
              <>
                <div className="error-box" style={{ display: "flex", gap: 8 }}>
                  <LuTriangleAlert />
                  {examsOnPickedDay.length} exam{examsOnPickedDay.length > 1 ? "s" : ""} that day. Fewer students may come.
                </div>
                {examsOnPickedDay.map((exam) => (
                  <div key={exam.id} className="exam-card">
                    <LuGraduationCap />
                    <span className="grow">{describeExam(exam)}</span>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
