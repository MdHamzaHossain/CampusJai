// University Dashboard: mark your university's midterm / final exam days.
//
// - Drag across days to select a range.
// - Click a single day to add or remove it (exams often have gaps).
// - Press Save. Organizers then see these days when they pick an event date.
import { useEffect, useState } from "react";
import dayjs from "dayjs";
import { LuSave, LuRotateCcw, LuGraduationCap, LuMousePointerClick } from "react-icons/lu";
import CalendarMonth from "../components/CalendarMonth.jsx";
import Segmented from "../components/Segmented.jsx";
import { useFetch } from "../lib/useFetch.js";
import { useAuth } from "../lib/auth.jsx";
import { api } from "../lib/api.js";
import { toKey } from "../lib/dates.js";

// every day key from a to b (in either order)
function daysBetween(a, b) {
  let start = dayjs(a);
  let end = dayjs(b);
  if (end.isBefore(start)) [start, end] = [end, start];
  const keys = [];
  for (let d = start; !d.isAfter(end); d = d.add(1, "day")) keys.push(toKey(d));
  return keys;
}

export default function UniversityDashboard() {
  const { user } = useAuth();
  const { data: rows, reload } = useFetch("/exams/mine");

  const [scope, setScope] = useState("UNIVERSITY");
  const [type, setType] = useState("MIDTERM");
  const [month, setMonth] = useState(dayjs());
  const [picked, setPicked] = useState([]);      // the days currently selected
  const [drag, setDrag] = useState(null);         // { start, end, adding } while dragging
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const department = scope === "DEPARTMENT" ? user.department : null;

  // the saved days for the chosen scope + type
  const saved = (rows || [])
    .filter((r) => r.type === type && (r.department || null) === department)
    .map((r) => r.date);

  // whenever the scope/type changes (or after saving), show the saved days
  useEffect(() => {
    setPicked(saved);
    setMessage("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, scope, type]);

  // finish a drag when the mouse button is released anywhere
  useEffect(() => {
    function finish() {
      if (!drag) return;
      const range = daysBetween(drag.start, drag.end);
      if (drag.adding) {
        setPicked([...new Set([...picked, ...range])].sort());
      } else {
        setPicked(picked.filter((key) => !range.includes(key)));
      }
      setDrag(null);
    }
    window.addEventListener("pointerup", finish);
    return () => window.removeEventListener("pointerup", finish);
  }, [drag, picked]);

  // is this day shown as picked right now (including the drag preview)?
  function isPicked(key) {
    if (drag && daysBetween(drag.start, drag.end).includes(key)) return drag.adding;
    return picked.includes(key);
  }

  async function save() {
    setError("");
    try {
      await api("/exams", { method: "PUT", body: { scope, type, dates: picked } });
      setMessage("Saved. Organizers will now see these exam days.");
      reload();
    } catch (err) {
      setError(err.message);
    }
  }

  const unsaved = picked.join() !== [...saved].sort().join();

  // summary of everything saved for this university
  const groups = {};
  for (const r of rows || []) {
    const label = `${r.type === "FINAL" ? "Finals" : "Midterms"} · ${r.department || "whole university"}`;
    if (!groups[label]) groups[label] = [];
    groups[label].push(r.date);
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow">{user.university?.name}</div>
          <h1>University dashboard</h1>
          <p>Mark your exam days so event organizers can avoid them. One student is enough for everyone.</p>
        </div>
      </div>

      <div className="two-col">
        <div>
          <div className="glass panel" style={{ marginBottom: 16, display: "flex", gap: 14, flexWrap: "wrap", alignItems: "center" }}>
            <div>
              <div className="label" style={{ marginBottom: 6 }}>These exams are for</div>
              <Segmented
                value={scope}
                onChange={setScope}
                options={[
                  { value: "UNIVERSITY", label: "Whole university" },
                  { value: "DEPARTMENT", label: `My department (${user.department})` },
                ]}
              />
            </div>
            <div>
              <div className="label" style={{ marginBottom: 6 }}>Exam type</div>
              <Segmented
                value={type}
                onChange={setType}
                options={[
                  { value: "MIDTERM", label: "Midterm" },
                  { value: "FINAL", label: "Final" },
                ]}
              />
            </div>
          </div>

          <CalendarMonth
            month={month}
            onMonthChange={setMonth}
            cellClass={(day, key) => (isPicked(key) ? "picked" : "")}
            cellProps={(day, key) => ({
              onPointerDown: (e) => {
                e.preventDefault();
                setDrag({ start: key, end: key, adding: !picked.includes(key) });
              },
              onPointerEnter: () => drag && setDrag({ ...drag, end: key }),
            })}
            renderDay={(day, key) =>
              isPicked(key) ? <div className="hint-text">{type === "FINAL" ? "Final" : "Midterm"}</div> : null
            }
            toolbar={
              <>
                <button className="btn btn-ghost btn-small" onClick={() => setPicked([...saved].sort())} disabled={!unsaved}>
                  <LuRotateCcw /> Undo
                </button>
                <button className="btn btn-primary btn-small" onClick={save} disabled={!unsaved}>
                  <LuSave /> Save {picked.length} days
                </button>
              </>
            }
          />
          <div className="legend">
            <span><LuMousePointerClick /> Drag to select a range, click a day to add or remove it</span>
          </div>
          {message && <div className="success-box">{message}</div>}
          {error && <div className="error-box">{error}</div>}
        </div>

        <div className="glass panel sticky">
          <h3 style={{ marginBottom: 12 }}>Saved for {user.university?.shortName}</h3>
          {Object.keys(groups).length === 0 && <div className="empty">No exam days saved yet.</div>}
          {Object.entries(groups).map(([label, dates]) => (
            <div key={label} className="exam-card">
              <LuGraduationCap />
              <span className="grow">
                <b>{label}</b>
                <br />
                <span className="hint">
                  {dates.length} days · {dayjs(dates[0]).format("D MMM")} to {dayjs(dates[dates.length - 1]).format("D MMM")}
                </span>
              </span>
            </div>
          ))}
          <p className="hint">Wrong dates? Anyone can report them from the calendar, and an admin will check.</p>
        </div>
      </div>
    </div>
  );
}
