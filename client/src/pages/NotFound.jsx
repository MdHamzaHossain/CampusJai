import { Link } from "react-router-dom";
import { LuCalendarX } from "react-icons/lu";

export default function NotFound() {
  return (
    <div className="page">
      <div className="glass panel empty">
        <LuCalendarX />
        <h2 style={{ margin: "6px 0" }}>This page is not on the calendar</h2>
        <Link to="/" className="btn btn-primary">Back to all events</Link>
      </div>
    </div>
  );
}
