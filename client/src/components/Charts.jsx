// Two small charts drawn with plain SVG / CSS (no chart library needed).
import { CHART_COLORS } from "../lib/colors.js";

// Horizontal bars: rows = [{ name, count, color? }]
export function BarList({ rows }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <div>
      {rows.map((row, i) => (
        <div key={row.name} className="bar-row">
          <span>{row.name}</span>
          <div className="bar-track">
            <div
              className="bar-fill"
              style={{
                width: `${(row.count / max) * 100}%`,
                background: row.color || CHART_COLORS[i % CHART_COLORS.length],
              }}
            />
          </div>
          <b>{row.count}</b>
        </div>
      ))}
    </div>
  );
}

// A donut chart: rows = [{ name, count }]
export function PieChart({ rows, size = 190 }) {
  const total = rows.reduce((sum, r) => sum + r.count, 0);
  const radius = 70;
  const circumference = 2 * Math.PI * radius;

  // each slice is a circle outline that only draws part of its length
  let offset = 0;
  const slices = rows.map((row, i) => {
    const length = total ? (row.count / total) * circumference : 0;
    const slice = {
      ...row,
      color: CHART_COLORS[i % CHART_COLORS.length],
      dash: `${length} ${circumference - length}`,
      offset: -offset,
    };
    offset += length;
    return slice;
  });

  return (
    <div className="pie-wrap">
      <svg width={size} height={size} viewBox="0 0 200 200" role="img" aria-label="Pie chart">
        <g transform="rotate(-90 100 100)">
          {slices.map((s) => (
            <circle
              key={s.name}
              cx="100"
              cy="100"
              r={radius}
              fill="none"
              stroke={s.color}
              strokeWidth="38"
              strokeDasharray={s.dash}
              strokeDashoffset={s.offset}
            />
          ))}
        </g>
        <text x="100" y="96" textAnchor="middle" fontSize="30" fontWeight="800" fill="currentColor">
          {total}
        </text>
        <text x="100" y="118" textAnchor="middle" fontSize="12" fill="currentColor" opacity="0.6">
          students
        </text>
      </svg>
      <div className="pie-legend">
        {slices.map((s) => (
          <span key={s.name}>
            <i className="dot" style={{ background: s.color }} />
            {s.name}
            <b>{s.count}</b>
            <span className="faint">{total ? Math.round((s.count / total) * 100) : 0}%</span>
          </span>
        ))}
      </div>
    </div>
  );
}
