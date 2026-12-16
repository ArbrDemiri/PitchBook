export const hours = Array.from({ length: 12 }, (_, index) => index + 10);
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
const venueClock = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Skopje",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  hourCycle: "h23",
});

export function venueNow() {
  const parts = Object.fromEntries(
    venueClock.formatToParts(new Date()).map(({ type, value }) => [type, Number(value)]),
  );
  return {
    today: new Date(parts.year, parts.month - 1, parts.day),
    hour: parts.hour,
  };
}

export function firstBookableDay() {
  const { today, hour } = venueNow();
  if (hour >= hours[hours.length - 1]) today.setDate(today.getDate() + 1);
  return today;
}

function slotKey(fieldId: number, date: Date, hour: number) {
  return `pitchbook:demo:${fieldId}:${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}:${hour}`;
}

export function availableHours(fieldId: number, date: Date) {
  const now = venueNow();
  return hours.filter((hour) => {
    if (date < now.today || (+date === +now.today && hour <= now.hour)) return false;
    return !localStorage.getItem(slotKey(fieldId, date, hour));
  });
}

export function reserveSlot(fieldId: number, date: Date, hour: number) {
  if (!availableHours(fieldId, date).includes(hour)) return false;
  // Demo only. Keep the occupied slot, never the player's contact details.
  localStorage.setItem(slotKey(fieldId, date, hour), "1");
  return true;
}
