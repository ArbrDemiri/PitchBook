import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { addDays, eveningOf, validDay } from "../app/admin/dates.ts";

// Resolve the same extensionless TypeScript import as Next.js under node --test.
const resolver = registerHooks({
  resolve(name, context, next) {
    return next(name === "./dates" ? "./dates.ts" : name, context);
  },
});
const { readBookings } = await import("../app/admin/bookings.ts");
resolver.deregister();

const venue = { id: 1, name: "Gjimanzi", calLink: "owner/field-1" };
const booking = {
  uid: "booking-1",
  eventType: { id: 101, slug: "field-1" },
  hosts: [{ username: "owner" }],
  start: "2027-01-01T00:00:00Z",
  end: "2027-01-01T01:00:00Z",
  attendees: [{ name: "Test", email: "test@example.com" }],
  status: "accepted",
};

test("the Skopje night ends at 02:00 in both winter and summer", () => {
  assert.equal(eveningOf(new Date("2027-01-01T00:59:59Z")), "2026-12-31");
  assert.equal(eveningOf(new Date("2027-01-01T01:00:00Z")), "2027-01-01");
  assert.equal(eveningOf(new Date("2027-06-30T23:00:00Z")), "2027-06-30");
  assert.equal(eveningOf(new Date("2027-07-01T00:00:00Z")), "2027-07-01");
  assert.equal(addDays("2028-02-23", 7), "2028-03-01");
  assert.equal(validDay("2026-02-29"), false);
  assert.equal(validDay("2028-02-29"), true);
  assert.equal(validDay(["2027-01-01"]), false);
});

test("only matching events for seven evenings are shown, across pages and year boundaries", async () => {
  const pages = [
    [
      { ...booking, uid: "other-host", hosts: [{ username: "someone" }] },
      { ...booking, uid: "other-event", eventType: { id: 102, slug: "personal" } },
      { ...booking, uid: "previous", start: "2026-12-25T00:00:00Z" },
      { ...booking, uid: "next", start: "2027-01-01T01:00:00Z" },
      booking,
    ],
    [booking, { ...booking, uid: "early", start: "2026-12-25T19:00:00Z", end: "2026-12-25T20:00:00Z" }],
  ];
  const offsets = [];
  const result = await readBookings("fixture", [venue], "2026-12-25", async (input, options) => {
    const url = new URL(input);
    assert.equal(url.origin + url.pathname, "https://api.cal.com/v2/bookings");
    assert.equal(options.headers.Authorization, "Bearer fixture");
    assert.equal(options.headers["cal-api-version"], "2024-08-13");
    assert.equal(options.cache, "no-store");
    assert.equal(options.redirect, "error");
    offsets.push(url.searchParams.get("skip"));
    const data = pages.shift();
    return Response.json({ status: "success", data, pagination: { hasNextPage: pages.length > 0 } });
  });
  assert.deepEqual(offsets, ["0", "5"]);
  assert.deepEqual(result.map((row) => row.uid), ["early", "booking-1"]);
  assert.deepEqual(result[1], {
    uid: "booking-1", day: "2026-12-31", start: "2027-01-01 01:00", end: "2027-01-01 02:00",
    venueId: 1, guest: "Test", contact: "test@example.com", status: "accepted",
  });
});

test("team venues match by event ID and ambiguous mappings are excluded", async () => {
  const team = { ...venue, calLink: "team/pitchbook/room", eventTypeId: 101 };
  const request = async () => Response.json({ status: "success", data: [booking] });
  const read = (venues) => readBookings("fixture", venues, "2026-12-31", request);
  assert.equal((await read([team])).length, 1);
  assert.deepEqual(await read([{ ...team, eventTypeId: 102 }]), []);
  assert.deepEqual(await read([team, { ...team, id: 2 }]), []);
});

test("failed or malformed API responses never look like an empty week", async () => {
  for (const response of [new Response("private details", { status: 401 }), Response.json({ status: "error" })]) {
    await assert.rejects(
      readBookings("fixture", [venue], "2026-12-31", async () => response),
      /Cal.com/,
    );
  }
});
