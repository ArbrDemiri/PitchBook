import { addDays, eveningOf, localTime } from "./dates";

export type Venue = {
  id: number;
  name: string;
  calLink?: string;
  eventTypeId?: number;
};

export type Reservation = {
  uid: string;
  venueId: number;
  day: string;
  start: string;
  end: string;
  guest: string;
  contact: string;
  status: string;
};

type CalBooking = {
  uid: string;
  start: string;
  end: string;
  status: string;
  eventType?: { id: number; slug: string };
  eventTypeId?: number;
  hosts?: { username: string }[];
  attendees?: { name?: string; email?: string; phoneNumber?: string }[];
};

function venueFor(booking: CalBooking, venues: Venue[]) {
  const id = booking.eventType?.id ?? booking.eventTypeId;
  const matches = venues.filter((venue) => {
    if (!venue.calLink) return false;
    if (venue.eventTypeId !== undefined) return venue.eventTypeId === id;
    return booking.hosts?.some(({ username }) =>
      `${username}/${booking.eventType?.slug}` === venue.calLink);
  });
  return matches.length === 1 ? matches[0] : undefined;
}

export async function readBookings(
  apiKey: string,
  venues: Venue[],
  from: string,
  request: typeof fetch = fetch,
): Promise<Reservation[]> {
  const until = addDays(from, 7);
  // Include both edges of the local week and filter by Skopje evening below.
  const query = new URLSearchParams({
    afterStart: addDays(from, -1) + "T23:59:59Z",
    beforeEnd: addDays(until, 1) + "T00:00:00Z",
    status: "upcoming,past,cancelled,unconfirmed",
    sortStart: "asc",
    take: "100",
  });
  if (venues.length && venues.every((venue) => venue.eventTypeId)) {
    query.set("eventTypeIds", venues.map((venue) => venue.eventTypeId).join(","));
  }
  const rows = new Map<string, Reservation>();
  const signal = AbortSignal.timeout(12000);
  for (let skip = 0; skip < 2000; ) {
    query.set("skip", String(skip));
    const response = await request(`https://api.cal.com/v2/bookings?${query}`, {
      headers: { Authorization: `Bearer ${apiKey}`, "cal-api-version": "2024-08-13" },
      signal, cache: "no-store", redirect: "error",
    });
    if (!response.ok) throw new Error("Cal.com request failed");
    const result = await response.json();
    if (result?.status !== "success" || !Array.isArray(result.data)) {
      throw new Error("Invalid Cal.com response");
    }
    for (const booking of result.data as CalBooking[]) {
      const venue = venueFor(booking, venues);
      if (!venue || !booking.uid) continue;
      const start = new Date(booking.start);
      const end = new Date(booking.end);
      const day = eveningOf(start);
      if (day < from || day >= until) continue;
      const guest = booking.attendees?.[0];
      rows.set(booking.uid, {
        uid: booking.uid, venueId: venue.id, day,
        start: localTime.format(start),
        end: localTime.format(end),
        guest: guest?.name || "Pa emër",
        contact: guest?.phoneNumber || guest?.email || "",
        status: booking.status,
      });
    }
    skip += result.data.length;
    if (!result.data.length || !(result.pagination?.hasNextPage ?? result.data.length === 100)) {
      return [...rows.values()].sort((a, b) => a.start.localeCompare(b.start));
    }
  }
  throw new Error("Cal.com pagination limit reached");
}
