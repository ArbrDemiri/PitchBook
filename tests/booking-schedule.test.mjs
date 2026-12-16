import assert from "node:assert/strict";
import test from "node:test";
import {
  availableHours, calSelection, firstBookableDay, openingHours, reserveSlot, slotDate,
  slotLabel, venueLabel,
} from "../app/components/booking/schedule.ts";

test("every weekday has six consecutive slots ending at 02:00", (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: Date.parse("2026-12-31T16:00:00Z") });
  assert.equal(openingHours, "20:00–02:00");
  for (let day = 1; day <= 7; day++) {
    assert.deepEqual(availableHours(new Date(2027, 0, day)).map(slotLabel), [
      "20:00–21:00", "21:00–22:00", "22:00–23:00",
      "23:00–00:00", "00:00–01:00", "01:00–02:00",
    ]);
  }
});

test("only future starts remain on the evening crossing New Year in Skopje", (t) => {
  const evening = new Date(2026, 11, 31);
  t.mock.timers.enable({ apis: ["Date"], now: Date.parse("2026-12-31T22:30:00Z") });
  assert.deepEqual(availableHours(evening), [0, 1]);
  t.mock.timers.tick(60 * 60 * 1000);
  assert.deepEqual(firstBookableDay(), evening);
  assert.deepEqual(availableHours(evening), [1]);
  t.mock.timers.tick(30 * 60 * 1000);
  assert.deepEqual(availableHours(evening), []);
  assert.deepEqual(firstBookableDay(), new Date(2027, 0, 1));
});

test("Cal.com gets the correct local date and UTC slot in winter, summer and on DST weekends", () => {
  for (const [evening, date, slot] of [
    [new Date(2026, 11, 31), "2027-01-01", "2027-01-01T00:00:00.000Z"],
    [new Date(2027, 2, 27), "2027-03-28", "2027-03-28T00:00:00.000Z"],
    [new Date(2027, 5, 30), "2027-07-01", "2027-06-30T23:00:00.000Z"],
    [new Date(2027, 9, 30), "2027-10-31", "2027-10-30T23:00:00.000Z"],
  ]) {
    assert.deepEqual(calSelection(evening, 1), { date, slot, "cal.tz": "Europe/Skopje" });
  }
  assert.deepEqual(slotDate(new Date(2028, 1, 28), 0), new Date(2028, 1, 29));
});

test(" reservations use the actual date and are isolated by venue", (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: Date.parse("2026-12-31T16:00:00Z") });
  const storage = new Map();
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: { getItem: storage.get.bind(storage), setItem: storage.set.bind(storage) },
  });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else delete globalThis.localStorage;
  });
  const evening = new Date(2026, 11, 31);
  assert.equal(reserveSlot(2, evening, 0), true);
  assert.equal(storage.get("pitchbook::2:2027-1-1:0"), "1");
  assert.equal(reserveSlot(2, evening, 0), false);
  assert.equal(reserveSlot(3, evening, 0), true);
  assert.equal(reserveSlot(2, evening, 2), false);
  assert.ok(availableHours(evening).includes(0));
});

test("community timestamps display the actual local day in Albanian, including midnight", () => {
  assert.equal(venueLabel(new Date("2026-12-31T23:00:00Z")), "1 janar 2027 · 00:00");
  assert.equal(venueLabel(new Date("2027-06-30T19:00:00Z")), "30 qershor 2027 · 21:00");
  assert.equal(venueLabel(new Date("2027-06-30T19:00:00Z"), false), "30 qershor 2027");
});
