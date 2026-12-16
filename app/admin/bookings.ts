import { addDays, eveningOf, localTime } from "./dates";

export type Venue = {
  id: number;
  name: string;
  calLink?: string;
  price?: number;
  eventTypeId?: number;
};

export type Payment = "unpaid" | "paid" | "no_show";
export type Snapshot = {
  uid: string;
  field_id: number;
  starts_at: string;
  ends_at: string;
  status: string;
  guest: string;
  email: string | null;
  phone: string | null;
  price_mkd: number;
  event_at: string;
  old_uid?: string;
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
  payment?: Payment;
  notes?: string;
};

export function displayBooking(b: Omit<Snapshot, "price_mkd" | "event_at">): Reservation {
  const start = new Date(b.starts_at);
  return {
    uid: b.uid, venueId: b.field_id, day: eveningOf(start),
    start: localTime.format(start), end: localTime.format(new Date(b.ends_at)),
    guest: b.guest, contact: b.phone || b.email || "", status: b.status,
  };
}

type CalBooking = {
  uid: string;
  start: string;
  end: string;
  status: string;
  updatedAt?: string | null;
  createdAt?: string;
  eventType?: { id?: number; slug: string };
  eventTypeId?: number;
  hosts?: { username: string }[];
  attendees?: { name?: string; email?: string; phoneNumber?: string }[];
};

export function venueFor(booking: Pick<CalBooking, "hosts" | "eventType" | "eventTypeId">, venues: Venue[]) {
  const id = booking.eventType?.id ?? booking.eventTypeId;
  const matches = venues.filter((venue) => {
    if (!venue.calLink) return false;
    if (venue.eventTypeId !== undefined) return venue.eventTypeId === id;
    return booking.hosts?.some(({ username }) =>
      `${username}/${booking.eventType?.slug}` === venue.calLink);
  });
  return matches.length === 1 ? matches[0] : undefined;
}

export async function readSnapshots(
  apiKey: string,
  venues: Venue[],
  from: string,
  request: typeof fetch = fetch,
): Promise<Snapshot[]> {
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
  const rows = new Map<string, Snapshot>();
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
        uid: booking.uid, field_id: venue.id, starts_at: start.toISOString(), ends_at: end.toISOString(),
        guest: guest?.name || "Pa emër", email: guest?.email || null, phone: guest?.phoneNumber || null,
        status: booking.status, price_mkd: venue.price ?? 0,
        event_at: booking.updatedAt || booking.createdAt || "1970-01-01T00:00:00Z",
      });
    }
    skip += result.data.length;
    if (!result.data.length || !(result.pagination?.hasNextPage ?? result.data.length === 100)) {
      return [...rows.values()].sort((a, b) => a.starts_at.localeCompare(b.starts_at));
    }
  }
  throw new Error("Cal.com pagination limit reached");
}


export async function readBookings(...args: Parameters<typeof readSnapshots>): Promise<Reservation[]> {
  return (await readSnapshots(...args)).map(displayBooking);
}
