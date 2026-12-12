// Event analytics - only organizers can open this page (the server checks).
import { Link, useParams } from "react-router-dom";
import { LuArrowLeft } from "react-icons/lu";
import { BarList, PieChart } from "../components/Charts.jsx";
import { useFetch } from "../lib/useFetch.js";

export default function Analytics() {
  const { id } = useParams();
  const { data: event } = useFetch(`/events/${id}`);
  const { data: stats, error } = useFetch(`/events/${id}/analytics`);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <Link to={`/events/${id}`} className="eyebrow"><LuArrowLeft /> Back to event</Link>
          <h1 style={{ marginTop: 6 }}>{event ? event.title : "Analytics"}</h1>
          <p>Who is interested in your event.</p>
        </div>
      </div>

      {error && <div className="error-box">{error}</div>}

      {stats && (
        <>
          <div className="stats">
            <div className="glass stat"><b>{stats.totalAttending}</b><span>students attending</span></div>
            <div className="glass stat"><b>{stats.byUniversity.length}</b><span>universities interested</span></div>
            <div className="glass stat"><b>{stats.otherUniversityPercent}%</b><span>from other universities</span></div>
            <div className="glass stat"><b>{stats.teamCount}</b><span>teams formed</span></div>
          </div>

          <div className="halves">
            <div className="glass panel">
              <h2 style={{ marginBottom: 16 }}>Universities</h2>
              {stats.byUniversity.length ? <BarList rows={stats.byUniversity} /> : <div className="empty">No one yet.</div>}
            </div>
            <div className="glass panel">
              <h2 style={{ marginBottom: 16 }}>Departments</h2>
              {stats.byDepartment.length ? <PieChart rows={stats.byDepartment} /> : <div className="empty">No one yet.</div>}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
