import "server-only";

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { fields } from "@/lib/data/fields";

const cookieName = "pitchbook_admin";
const lifetime = 8 * 60 * 60;

export type AdminSession = { scope: "all" } | { scope: number };

function digest(value: string) {
  return createHash("sha256").update(value).digest();
}

function signature(scope: string, expires: string, secret: string) {
  return createHmac("sha256", secret)
    .update(`pitchbook-admin:${scope}:${expires}`)
    .digest("base64url");
}

function configuredEntries() {
  const entries: { scope: string; secret: string }[] = [];
  const superSecret = process.env.ADMIN_PASSWORD?.trim();
  if (superSecret && superSecret.length >= 16) {
    entries.push({ scope: "all", secret: superSecret });
  }
  for (const field of fields) {
    const venueSecret = process.env[`ADMIN_PASSWORD_${field.id}`]?.trim();
    if (venueSecret && venueSecret.length >= 16) {
      entries.push({ scope: String(field.id), secret: venueSecret });
    }
  }
  return entries;
}

export function adminConfigured() {
  return configuredEntries().length > 0;
}

export async function isAdmin(): Promise<AdminSession | null> {
  const token = (await cookies()).get(cookieName)?.value;
  if (!adminConfigured() || !token) return null;

  const [scope, expires, mac, ...extra] = token.split(".");
  if (!scope || !mac || extra.length || !/^\d+$/.test(expires) || Number(expires) <= Date.now()) {
    return null;
  }

  const entry = configuredEntries().find((item) => item.scope === scope);
  if (!entry) return null;

  const valid = timingSafeEqual(digest(mac), digest(signature(scope, expires, entry.secret)));
  if (!valid) return null;

  return scope === "all" ? { scope: "all" } : { scope: Number(scope) };
}

export async function login(form: FormData) {
  const password = form.get("password");
  const entries = configuredEntries();
  if (!entries.length || typeof password !== "string") {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return false;
  }

  const matched = entries.find((entry) =>
    timingSafeEqual(digest(password), digest(entry.secret)),
  );
  if (!matched) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return false;
  }

  const expires = String(Date.now() + lifetime * 1000);
  (await cookies()).set(
    cookieName,
    `${matched.scope}.${expires}.${signature(matched.scope, expires, matched.secret)}`,
    {
      path: "/admin",
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      maxAge: lifetime,
    },
  );
  return true;
}

export async function logout() {
  (await cookies()).delete({ name: cookieName, path: "/admin" });
}