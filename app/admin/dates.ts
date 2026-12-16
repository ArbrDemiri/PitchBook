export const localTime = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Skopje", year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

export function addDays(day: string, amount: number) {
  const date = new Date(day + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

// A booking starting before 02:00 belongs to the preceding evening.
export function eveningOf(instant: Date) {
  const [day, time] = localTime.format(instant).split(" ");
  return time < "02:00" ? addDays(day, -1) : day;
}

export function validDay(value: unknown): value is string {
  return typeof value === "string" && /^20\d{2}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) && addDays(value, 0) === value;
}
