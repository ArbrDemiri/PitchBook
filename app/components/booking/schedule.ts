export const eveningHours = [20, 21, 22, 23];
export const overnightHours = [0, 1];
const hours = [...eveningHours, ...overnightHours];

function time(hour: number) {
  return `${String(hour % 24).padStart(2, "0")}:00`;
}

export const openingHours = `${time(hours[0])}–${time(hours[hours.length - 1] + 1)}`;

export function slotLabel(hour: number) {
  return `${time(hour)}–${time(hour + 1)}`;
}

// The calendar selects the evening. The last two starts belong to the next date.
export function slotDate(evening: Date, hour: number) {
  const date = new Date(evening);
  if (overnightHours.includes(hour)) date.setDate(date.getDate() + 1);
  return date;
}

const months = [
  "Janar", "Shkurt", "Mars", "Prill", "Maj", "Qershor",
  "Korrik", "Gusht", "Shtator", "Tetor", "Nëntor", "Dhjetor",
];

// Some browsers fall back to English for sq-AL.
export function monthLabel(date: Date) {
  return `${months[date.getMonth()]} ${date.getFullYear()}`;
}

export function dateLabel(date: Date) {
  return `${date.getDate()} ${monthLabel(date).toLowerCase()}`;
}

// Compare dates and hours in the venue's time zone, even for visitors abroad.
const timeZone = "Europe/Skopje";
const venueClock = new Intl.DateTimeFormat("sv-SE", {
  timeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function venueParts(instant: Date) {
  return Object.fromEntries(
    venueClock.formatToParts(instant).map(({ type, value }) => [type, Number(value)]),
  );
}

export function venueLabel(instant: Date, withTime = true) {
  const { day, month, year, hour, minute } = venueParts(instant);
  const label = day + " " + months[month - 1].toLowerCase() + " " + year;
  if (!withTime) return label;
  return label + " · " + String(hour).padStart(2, "0") + ":" + String(minute).padStart(2, "0");
}

// Cal.com expects an absolute slot time and a venue-local calendar date.
export function calSelection(evening: Date, hour: number) {
  const day = slotDate(evening, hour);
  const wallTime = Date.UTC(day.getFullYear(), day.getMonth(), day.getDate(), hour);
  let start = wallTime;
  // Recheck the offset once for nights when daylight saving changes.
  for (let i = 0; i < 2; i++) {
    const local = venueParts(new Date(start));
    start += wallTime - Date.UTC(local.year, local.month - 1, local.day, local.hour);
  }
  return {
    date: new Date(wallTime).toISOString().slice(0, 10),
    slot: new Date(start).toISOString(),
    "cal.tz": timeZone,
  };
}

export function venueNow() {
  const parts = venueParts(new Date());
  return {
    today: new Date(parts.year, parts.month - 1, parts.day),
    hour: parts.hour,
  };
}

export function firstBookableDay() {
  const { today, hour } = venueNow();
  // At 00:xx the 01:00 start of the previous evening is still available.
  if (hour < overnightHours[overnightHours.length - 1]) today.setDate(today.getDate() - 1);
  return today;
}

function slotKey(fieldId: number, date: Date, hour: number) {
  return `pitchbook::${fieldId}:${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}:${hour}`;
}

export function availableHours(evening: Date, FieldId?: number) {
  const now = venueNow();
  return hours.filter((hour) => {
    const date = slotDate(evening, hour);
    if (date < now.today || (+date === +now.today && hour <= now.hour)) return false;
    return FieldId === undefined || !localStorage.getItem(slotKey(FieldId, date, hour));
  });
}

export function reserveSlot(fieldId: number, evening: Date, hour: number) {
  if (!availableHours(evening, fieldId).includes(hour)) return false;
  //  only. Keep the occupied slot, never the player's contact details.
  localStorage.setItem(slotKey(fieldId, slotDate(evening, hour), hour), "1");
  return true;
}
