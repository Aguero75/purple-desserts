const lagosTimeFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Africa/Lagos",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function getLagosYear(date: Date = new Date()): number {
  const parts = lagosTimeFormat.formatToParts(date);
  return Number(parts.find((part) => part.type === "year")?.value);
}

export function lagosDateKey(date: Date = new Date()): string {
  const parts = lagosTimeFormat.formatToParts(date);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;
  return `${year}-${month}-${day}`;
}

export function formatLagosDate(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-NG", {
    timeZone: "Africa/Lagos",
    dateStyle: "medium",
  }).format(date);
}
