// The left side of the login / register pages: a little animated calendar.
const EVENT_DAYS = { 3: "#0e9f6e", 9: "#2563eb", 10: "#2563eb", 16: "#d97706", 20: "#db2777", 25: "#7c3aed" };
const EXAM_DAYS = [13, 14, 15, 17];

export default function AuthArt() {
  return (
    <div className="auth-art">
      <div className="eyebrow">For university students in Bangladesh</div>
      <h1>
        Every campus event, <em>one calendar.</em>
      </h1>
      <p>
        Find hackathons, seminars and cultural nights at other universities, see who else is going,
        and plan events around everyone's exams.
      </p>
      <div className="mini-cal" aria-hidden="true">
        {Array.from({ length: 28 }, (_, i) => {
          const n = i + 1;
          if (EVENT_DAYS[n]) {
            return (
              <i key={n} className="ev" style={{ background: EVENT_DAYS[n], animationDelay: `${n * 0.15}s` }}>
                {n}
              </i>
            );
          }
          return <i key={n} className={EXAM_DAYS.includes(n) ? "ex" : ""}>{n}</i>;
        })}
      </div>
    </div>
  );
}
