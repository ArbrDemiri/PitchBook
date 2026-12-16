import { readFile } from "node:fs/promises";
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";

const db = new PGlite();
const uid = n => "00000000-0000-4000-8000-00000000000" + n;

before(async () => {
  // Supply the Supabase roles and auth identity in an isolated PostgreSQL database.
  await db.exec(`
    create role anon;
    create role authenticated;
    create role service_role bypassrls;
    create schema auth;
    create table auth.users(id uuid primary key, email text, email_confirmed_at timestamptz);
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
    $$;
    insert into auth.users values ('${uid(1)}','Arbr@example.com',now()),
      ('${uid(2)}','guest@example.com',now()), ('${uid(3)}','third@example.com',now()),
      ('${uid(4)}','unverified@example.com',null);`);
  await db.exec(await readFile(new URL("../supabase/migrations/202612160001_pitchbook.sql", import.meta.url), "utf8"));
  await db.exec(await readFile(new URL("../supabase/migrations/202612160002_field_reports.sql", import.meta.url), "utf8"));
});
after(() => db.close());

async function as(role) {
  await db.exec(`reset role; reset request.jwt.claim.sub;`);
  if (typeof role === "number") {
    await db.exec(`set role authenticated; set request.jwt.claim.sub='${uid(role)}'`);
  } else {
    await db.exec("set role " + role);
  }
}

async function scalar(sql, args = []) {
  const result = await db.query("select " + sql + " as value", args);
  return result.rows[0].value;
}

const community = (field = 1) => scalar("pitchbook_community($1)", [field]);
const sync = rows => scalar("pitchbook_sync($1)", [JSON.stringify(rows)]);
const slot = {
  uid: "future", field_id: 1, guest: "Arbr", email: " ARBR@example.com ",
  phone: "private phone", price_mkd: 200, status: "accepted",
  starts_at: "2099-01-02T19:00:00Z", ends_at: "2099-01-02T20:00:00Z", event_at: "2025-01-02T10:00:00Z",
};

test("public roles cannot read staff data, invoke admin functions or forge player identities", async () => {
  await as("service_role");
  await sync([slot]);
  for (const role of ["anon", 1]) {
    await as(role);
    await assert.rejects(db.query("select * from pitchbook_bookings"), /permission denied/);
    await assert.rejects(db.query("select * from favorites"), /permission denied/);
    await assert.rejects(db.query("update pitchbook_bookings set payment='paid'"), /permission denied/);
    await assert.rejects(sync([slot]), /permission denied/);
    await assert.rejects(scalar("pitchbook_report('2025-01-01')"), /permission denied/);
    await assert.rejects(scalar("pitchbook_field_report('2025-01-01',1)"), /permission denied/);
  }
  await as("anon");
  await assert.rejects(scalar("pitchbook_favorite(1,true)"), /permission denied/);
  await as(4);
  await assert.rejects(scalar("pitchbook_review(1,4,'','Alias')"), /verify_email/);
});

test("ratings and comments are real, per field, editable and separate from private favorites", async () => {
  await as(1);
  await assert.rejects(scalar("pitchbook_review(1,6,'','Player')"), /rating_check/);
  await scalar("pitchbook_review(1,3,' First ','Player')");
  await scalar("pitchbook_review(1,5,' Great ','Player')");
  await scalar("pitchbook_favorite(1,true)");
  await scalar("pitchbook_favorite(1,true)");
  assert.deepEqual((await community(0)).favorites, [1]);
  await as(2);
  await scalar("pitchbook_review(1,4,'','Guest')");
  assert.deepEqual((await community(0)).favorites, []);
  assert.equal((await community()).reviews[0].mine, true);
  await as("anon");
  assert.deepEqual((await community(0)).ratings, {1: {average: 4.5,count: 2}});
  assert.deepEqual((await community(2)).reviews, []);
  assert.ok((await community()).reviews.some(x => x.comment === "Great" && !x.mine));
  await as(1);
  await scalar("pitchbook_review(1,null,'','')");
  await scalar("pitchbook_favorite(1,false)");
  assert.deepEqual((await community()).ratings, {1: {average: 4,count: 1}});
  assert.deepEqual((await community()).favorites, []);
});

test("verified Cal attendee can post, other players join or leave without overbooking or leaking contacts", async () => {
  await as("service_role");
  await sync([slot, { ...slot, uid: "pending", status: "pending" }]);
  await as(2);
  const post = () => scalar("pitchbook_post_match('future','players',1,'5x5')");
  assert.deepEqual((await community()).slots, []);
  await assert.rejects(post(), /booking_unavailable/);
  await as(1);
  assert.deepEqual((await community()).slots.map(row => row.uid), ["future"]);
  await assert.rejects(scalar("pitchbook_post_match('pending','players',1,'')"), /booking_unavailable/);
  await post();
  const state = await community();
  assert.deepEqual(state.slots, []);
  const match = state.matches[0];
  assert.equal(match.mine, true);
  const participate = action => scalar("pitchbook_participate($1,$2,'Teammate')", [match.id, action]);
  await assert.rejects(participate("join"), /not_allowed/);
  await as(2);
  await participate("join");
  assert.equal((await community()).matches[0].joined, true);
  await assert.rejects(participate("close"), /not_allowed/);
  await as(3);
  await assert.rejects(participate("join"), /match_full/);
  await as("anon");
  const publicData = await community();
  assert.equal(publicData.matches[0].taken, 1);
  assert.doesNotMatch(JSON.stringify(publicData), /example.com|Teammate|private phone|future/);
  await as(1);
  assert.deepEqual((await community()).matches[0].names, ["Teammate"]);
  await as(2);
  await participate("leave");
  await as(1);
  assert.equal((await community()).matches[0].taken, 0);
  await participate("close");
  await scalar("pitchbook_post_match('future','opponent',1,'')");
  await as("service_role");
  await sync([{...slot, status: "cancelled", event_at:"2025-01-03T00:00:00Z"}]);
  await sync([slot]);
  await as(1);
  assert.deepEqual((await community()).matches, []);
  assert.deepEqual((await community()).slots, []);
  // A newer confirmation for the same UID must not revive a cancelled request.
  await as("service_role");
  await sync([{...slot, event_at:"2025-01-04T00:00:00Z"}]);
  await as(1);
  assert.deepEqual((await community()).matches, []);
  assert.deepEqual((await community()).slots.map(row => row.uid), ["future"]);
});

test("monthly report uses Skopje evenings, frozen prices, no-shows, deduplicated visits and cancellations", async () => {
  await as("service_role");
  const past = { ...slot, starts_at: "2024-12-10T19:00:00Z", ends_at: "2024-12-10T20:00:00Z" };
  const rows = [
    { ...past, uid: "dec" },
    { ...past, uid: "dec2", starts_at:"2024-12-11T19:00:00Z", ends_at:"2024-12-11T20:00:00Z" },
    { ...past, uid: "midnight", starts_at:"2025-01-01T00:00:00Z", ends_at:"2025-01-01T01:00:00Z" },
    { ...past, uid: "cancel", status: "cancelled" },
    { ...past, uid: "absent" },
    { ...past, uid: "jan", starts_at:"2025-01-01T19:00:00Z", ends_at:"2025-01-01T20:00:00Z" },
  ];
  await sync(rows);
  await db.exec(`update pitchbook_bookings set notes='private', payment='paid' where uid in ('dec','midnight','cancel','jan');
    update pitchbook_bookings set payment='no_show' where uid='absent'`);
  await sync(rows);
  await sync([{...past, uid:"dec",price_mkd:700,event_at:"2025-02-01T10:00:00Z"}]);
  assert.equal(await scalar("(select notes from pitchbook_bookings where uid='dec')"), "private");
  await sync([1, 2].map(i => ({
    ...past, uid: "elsewhere" + i, field_id: 2, price_mkd: 750, guest: "Private", email: "private@example.com",
  })));
  await db.exec("update pitchbook_bookings set payment='paid' where field_id=2");
  await assert.rejects(scalar("pitchbook_report('2024-12-01')"), /permission denied/);
  assert.deepEqual(await scalar("pitchbook_field_report('2024-12-01',1)"), {
    income:400, paid:2, confirmed:3, cancelled:1, noShows:1,
    hours:[{hour:"20:00",total:2},{hour:"01:00",total:1}],
    players:[{name:"Arbr",email:"arbr@example.com",total:3}],
  });
  assert.equal((await scalar("pitchbook_field_report('2025-01-01',1)")).income, 200);
  const other = await scalar("pitchbook_field_report('2024-12-01',2)");
  assert.equal(other.income, 1500);
  assert.deepEqual(other.players, [{ name: "Private", email: "private@example.com", total: 2 }]);
  assert.equal((await scalar("pitchbook_field_report('2024-12-01',3)")).income, 0);
});

test("rescheduling before a late creation never reopens the old slot", async () => {
  await as("service_role");
  await sync([{...slot, uid:"new",old_uid:"old",event_at:"2025-02-01T10:00:00Z"}]);
  await sync([{...slot,uid:"old"}]);
  assert.equal(await scalar("(select status from pitchbook_bookings where uid='old')"), "cancelled");
  assert.equal(await scalar("(select status from pitchbook_bookings where uid='new')"), "accepted");
});
