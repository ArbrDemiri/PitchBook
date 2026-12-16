import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { venues } from "@/lib/supabase/server";

const cookieName = "pitchbook_venue_v2";
const lifetime = 8 * 60 * 60;

function accounts() {
  return venues().map(venue => ({
    venue,
    secret: process.env[`ADMIN_PASSWORD_${venue.id}`]?.trim() ?? "",
  })).filter((a, _, all) =>
    a.secret.length >= 16 && all.filter(b => b.secret === a.secret).length === 1
  );
}

function equal(a: string, b: string) {
  const hash = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(hash(a), hash(b));
}

function sign(value: string, secret: string) {
  return createHmac("sha256", secret)
    .update("venue-v2:" + value).digest("base64url");
}

export function adminConfigured() {
  return accounts().length > 0;
}

export async function isAdmin() {
  const value = (await cookies()).get(cookieName)?.value;
  if (!value) return null;
  const [id, expires, mac, ...extra] = value.split(".");
  const account = accounts().find(a => String(a.venue.id) === id);
  if (!account || !mac || extra.length || !/^\d+$/.test(expires)) return null;
  const remaining = Number(expires) - Date.now();
  if (remaining <= 0 || remaining > lifetime * 1000) return null;
  if (!equal(mac, sign(id + "." + expires, account.secret))) return null;
  return { scope: account.venue.id, venue: account.venue };
}

export async function login(form: FormData) {
  const password = form.get("password");
  const account = accounts().find(a =>
    typeof password === "string" && equal(password, a.secret)
  );
  if (!account) {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return false;
  }
  const value = account.venue.id + "." + (Date.now() + lifetime * 1000);
  (await cookies()).set(cookieName, value + "." + sign(value, account.secret), {
    path: "/admin", httpOnly: true, sameSite: "strict",
    secure: process.env.NODE_ENV === "production", maxAge: lifetime,
  });
  return true;
}

export async function logout() {
  (await cookies()).delete({ name: cookieName, path: "/admin" });
}
