// Every university gets its own colour, so the calendar shows who is hosting.
const PALETTE = [
  "#0e9f6e", // green
  "#2563eb", // blue
  "#d97706", // marigold
  "#db2777", // pink
  "#7c3aed", // violet
  "#0891b2", // teal
  "#ea580c", // orange
  "#65a30d", // lime
];

export function universityColor(universityId) {
  if (!universityId) return "#64748b";
  return PALETTE[(universityId - 1) % PALETTE.length];
}

// Colours for charts
export const CHART_COLORS = PALETTE;
