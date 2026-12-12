// A month calendar. Used by every calendar page in CampusJai.
//
// Props:
//   month          dayjs object for any day in the month to show
//   onMonthChange  called with the new month when the user clicks < or >
//   renderDay      (day, dayKey) => what to show inside the day box
//   cellClass      (day, dayKey) => extra CSS classes for the day box (optional)
//   cellProps      (day, dayKey) => extra props, e.g. mouse events (optional)
//   onDayClick     (dayKey) => ...                                     (optional)
//   selectedKey    the selected "YYYY-MM-DD"                          (optional)
//   isDisabled     (day) => true if the day cannot be picked           (optional)
//   toolbar        extra things to show on the right of the header     (optional)
import { useState } from "react";
import dayjs from "dayjs";
import { LuChevronLeft, LuChevronRight } from "react-icons/lu";
import { monthGrid, toKey, todayKey, isWeekend } from "../lib/dates.js";
import { holidayName } from "../lib/holidays.js";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function CalendarMonth({
  month,
  onMonthChange,
  renderDay,
  cellClass,
  cellProps,
  onDayClick,
  selectedKey,
  isDisabled,
  toolbar,
}) {
  // which way the grid slides when the month changes
  const [direction, setDirection] = useState("next");

  function go(amount) {
    setDirection(amount > 0 ? "next" : "prev");
    onMonthChange(dayjs(month).add(amount, "month"));
  }

  function goToday() {
    setDirection(dayjs().isBefore(month) ? "prev" : "next");
    onMonthChange(dayjs());
  }

  const today = todayKey();
  const shownMonth = dayjs(month).month();

  return (
    <div className="calendar glass">
      <div className="cal-head">
        <div className="cal-title">
          {dayjs(month).format("MMMM")}
          <small>{dayjs(month).format("YYYY")}</small>
        </div>
        <button className="icon-btn" onClick={() => go(-1)} aria-label="Previous month">
          <LuChevronLeft />
        </button>
        <button className="icon-btn" onClick={() => go(1)} aria-label="Next month">
          <LuChevronRight />
        </button>
        <button className="btn btn-ghost btn-small" onClick={goToday}>
          Today
        </button>
        <div className="spacer" />
        {toolbar}
      </div>

      <div className="weekdays">
        {WEEKDAYS.map((name) => (
          <div key={name}>{name}</div>
        ))}
      </div>

      <div key={dayjs(month).format("YYYY-MM")} className={`month-grid slide-${direction}`}>
        {monthGrid(month).map((day) => {
          const key = toKey(day);
          const disabled = isDisabled ? isDisabled(day) : false;
          const holiday = holidayName(key);

          const classes = ["cell"];
          if (day.month() !== shownMonth) classes.push("outside");
          if (isWeekend(day)) classes.push("weekend");
          if (key === today) classes.push("today");
          if (key === selectedKey) classes.push("selected");
          if (disabled) classes.push("disabled");
          if (cellClass) classes.push(cellClass(day, key));

          return (
            <div
              key={key}
              className={classes.join(" ")}
              onClick={() => !disabled && onDayClick && onDayClick(key)}
              {...(cellProps ? cellProps(day, key) : {})}
            >
              <div className="cell-top">
                <span className="day-num">{day.date()}</span>
                {holiday && <span className="holiday">{holiday}</span>}
              </div>
              {renderDay && renderDay(day, key)}
            </div>
          );
        })}
      </div>
    </div>
  );
}
