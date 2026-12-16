import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { registerHooks } from "node:module";
import test from "node:test";

const key = () => randomBytes(24).toString("hex");
const passwords = [key(), key(), key(), key()];
process.env.ADMIN_PASSWORD = key();
process.env.CALCOM_API_KEY = key();
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://supabase.example.test";
process.env.SUPABASE_SECRET_KEY = key();
for (const [index, password] of passwords.entries()) {
  const id = index + 1;
  process.env[`ADMIN_PASSWORD_${id}`] = password;
  process.env[`CALCOM_FIELD_${id}`] = "https://cal.com/example/venue-" + id;
  process.env[`CALCOM_EVENT_ID_${id}`] = String(100 + id);
}

// Use the real session, server actions, and Supabase client with local cookies and fetch.
const resolver = registerHooks({
  resolve(name, context, next) {
    if (name === "next/headers" || name === "server-only") {
      const stub = name === "next/headers" ? "export const cookies = () => globalThis.testCookies" : "";
      return { url: "data:text/javascript," + encodeURIComponent(stub), shortCircuit: true };
    }
    if (name.startsWith("@/lib/")) {
      return { url: new URL("../" + name.slice(2) + ".ts", import.meta.url).href, shortCircuit: true };
    }
    return next(["./session", "./bookings", "./dates"].includes(name) ? name + ".ts" : name, context);
  },
});
const { login, logout, isAdmin } = await import("../app/admin/session.ts");
const { saveDetails, importWeek } = await import("../app/admin/actions.ts");
const { readMonthlyReport } = await import("../app/admin/monthly.ts");
const { database } = await import("../lib/supabase/server.ts");
resolver.deregister();

const jar = new Map();
globalThis.testCookies = {
  get: name => jar.get(name),
  set: (name, value) => jar.set(name, { value }),
  delete: ({ name }) => jar.delete(name),
};

function signIn(password) {
  const form = new FormData();
  form.set("password", password);
  return login(form);
}

test("only distinct venue passwords work and changing a password ends that session", async () => {
  assert.equal(await signIn(process.env.ADMIN_PASSWORD), false);
  assert.equal(await isAdmin(), null);
  for (const [index, password] of passwords.entries()) {
    assert.equal(await signIn(password), true);
    const session = await isAdmin();
    assert.equal(session.scope, index + 1);
    assert.equal(session.venue.id, index + 1);
    await logout();
    assert.equal(await isAdmin(), null);
  }
  await signIn(passwords[0]);
  process.env.ADMIN_PASSWORD_2 = passwords[0];
  assert.equal(await isAdmin(), null);
  process.env.ADMIN_PASSWORD_2 = passwords[1];
  process.env.ADMIN_PASSWORD_1 = key();
  assert.equal(await isAdmin(), null);
  process.env.ADMIN_PASSWORD_1 = passwords[0];
  await logout();
});

test("actions use the signed-in venue for Cal.com imports and payment edits", async t => {
  const requests = [];
  t.mock.method(globalThis, "fetch", async (input, options) => {
    const url = new URL(input);
    requests.push(url);
    if (url.hostname === "api.cal.com") {
      const data = [1, 2].map(id => ({
        uid: "booking-" + id, eventTypeId: 100 + id, status: "accepted",
        start: "2026-12-17T19:00:00Z", end: "2026-12-17T20:00:00Z",
      }));
      return Response.json({ status: "success", data });
    }
    if (url.pathname.endsWith("/rpc/pitchbook_sync")) {
      const { p_rows } = JSON.parse(options.body);
      assert.deepEqual(p_rows.map(row => row.field_id), [2]);
      return Response.json(null);
    }
    assert.equal(options.method, "PATCH");
    const own = url.searchParams.get("uid") === "eq.booking-2";
    return Response.json(own ? [{ uid: "booking-2" }] : []);
  });
  assert.ok((await importWeek("2026-12-16")).error);
  assert.ok(await saveDetails("booking-1", "paid", "private"));
  assert.equal(requests.length, 0);
  await signIn(passwords[1]);
  assert.deepEqual(await importWeek("2026-12-16"), { count: 1 });
  assert.equal(requests[0].searchParams.get("eventTypeIds"), "102");
  assert.ok(await saveDetails("booking-1", "paid", "private"));
  assert.equal(await saveDetails("booking-2", "paid", "private"), null);
  assert.deepEqual(requests.slice(2).map(url => url.searchParams.get("field_id")), ["eq.2", "eq.2"]);
  process.env.CALCOM_EVENT_ID_1 = "102";
  assert.ok((await importWeek("2026-12-16")).error);
  process.env.CALCOM_EVENT_ID_1 = "101";
  await logout();
});

test("before the new migration, the report reads only the selected venue and month, across pages", async t => {
  const urls = [];
  const row = {
    status: "accepted", payment: "paid", price_mkd: 1200, guest: "Test", email: "test@example.com",
    starts_at: "2025-01-01T00:00:00Z",
  };
  const pages = [[row, { ...row, payment: "no_show" }], [
    { ...row, status: "cancelled" }, { ...row, payment: "unpaid" },
  ]];
  t.mock.method(globalThis, "fetch", async (input, options) => {
    const url = new URL(input);
    urls.push(url);
    if (urls.length === 1) {
      assert.equal(url.pathname, "/rest/v1/rpc/pitchbook_field_report");
      assert.deepEqual(JSON.parse(options.body), { p_field: 3, p_month: "2024-12-01" });
      return Response.json({ code: "PGRST202" }, { status: 404 });
    }
    return Response.json(pages.shift(), { headers: { "Content-Range": "0-1/4" } });
  });
  assert.deepEqual(await readMonthlyReport(database(), 3, "2024-12"), {
    income: 1200, paid: 1, confirmed: 2, cancelled: 1, noShows: 1,
    hours: [{ hour: "01:00", total: 2 }],
    players: [{ name: row.guest, email: row.email, total: 2 }],
  });
  assert.equal(urls.length, 3);
  for (const { pathname, searchParams } of urls.slice(1)) {
    assert.equal(pathname, "/rest/v1/pitchbook_bookings");
    assert.equal(searchParams.get("field_id"), "eq.3");
    assert.deepEqual(searchParams.getAll("evening"), ["gte.2024-12-01", "lt.2025-01-01"]);
  }
  assert.equal(urls[2].searchParams.get("offset"), "2");
});
