// Recharts needs literal colour values; these mirror the tokens in globals.css.
export const chart = {
  accent: "#2aa89a",
  accentSoft: "#1d6f66",
  info: "#6aa9d1",
  warn: "#d6a13f",
  grid: "#2b3237",
  axis: "#67737a",
  tooltipBg: "#1f2428",
  tooltipBorder: "#3a444b",
  text: "#e8edef",
} as const;

export const tooltipStyle = {
  background: chart.tooltipBg,
  border: `1px solid ${chart.tooltipBorder}`,
  borderRadius: 6,
  color: chart.text,
  fontSize: 13,
} as const;
