// Temperature display helper: values are stored in Celsius and converted
// for display when the user toggles the unit switch (dynamic content).
export function fmtTemp(celsius, unit) {
  if (celsius === null || celsius === undefined || Number.isNaN(celsius)) return "—";
  const v = unit === "F" ? (celsius * 9) / 5 + 32 : celsius;
  return `${Math.round(v)}°${unit}`;
}

export function fmtTime(value) {
  if (!value) return "—";
  if (typeof value === "string" && !value.includes("T")) return value; // e.g. "06:58 AM" from wttr.in
  const d = value instanceof Date ? value : new Date(value);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function fmtDateTime(value) {
  if (!value) return "—";
  if (typeof value === "string" && !value.includes("T")) return value;
  const d = value instanceof Date ? value : new Date(value);
  return d.toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
}
