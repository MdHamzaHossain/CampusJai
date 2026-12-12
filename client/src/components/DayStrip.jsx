// A row of the month's days that scrolls sideways.
// The selected day slides into the middle.
import { useEffect, useRef } from "react";
import dayjs from "dayjs";
import { toKey, todayKey, isWeekend } from "../lib/dates.js";

// dotColors(dayKey) -> list of colours, one dot per event (max 3 shown)
export default function DayStrip({ month, selectedKey, onSelect, dotColors }) {
  const stripRef = useRef(null);

  const first = dayjs(month).startOf("month");
  const days = Array.from({ length: first.daysInMonth() }, (_, i) => first.add(i, "day"));
  const today = todayKey();

  // scroll the selected day into the middle
  useEffect(() => {
    const strip = stripRef.current;
    const button = strip && strip.querySelector(".strip-day.selected");
    if (!button) return;
    const left = button.offsetLeft - strip.clientWidth / 2 + button.clientWidth / 2;
    strip.scrollTo({ left: left, behavior: "smooth" });
  }, [selectedKey, month]);

  return (
    <div className="day-strip-wrap">
      <div className="day-strip" ref={stripRef}>
        {days.map((day) => {
          const key = toKey(day);
          const colors = dotColors ? dotColors(key).slice(0, 3) : [];
          const classes = ["strip-day"];
          if (key === selectedKey) classes.push("selected");
          if (key === today) classes.push("today");
          if (isWeekend(day)) classes.push("weekend");

          return (
            <button key={key} className={classes.join(" ")} onClick={() => onSelect(key)}>
              <span className="wd">{day.format("ddd")}</span>
              <span className="n">{day.date()}</span>
              <span className="dots">
                {colors.map((color, i) => (
                  <i key={i} style={{ background: color }} />
                ))}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
