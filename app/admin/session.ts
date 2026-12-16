import "server-only";

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const cookieName = "pitchbook_admin";
const lifetime = 8 * 60 * 60;

function digest(value: string) {
  return createHash("sha256").update(value).digest();
}

function signature(expires: string, secret: string) {
  return createHmac("sha256", secret).update(`pitchbook-admin:${expires}`).digest("base64url");
}

export function adminConfigured() {
  return (process.env.ADMIN_PASSWORD?.trim().length ?? 0) >= 16;
}

export async function isAdmin() {
  const token = (await cookies()).get(cookieName)?.value;
  const secret = process.env.ADMIN_PASSWORD;
  if (!adminConfigured() || !token || !secret) return false;

  const [expires, mac, ...extra] = token.split(".");
  if (!mac || extra.length || !/^\d+$/.test(expires) || Number(expires) <= Date.now()) return false;
  return timingSafeEqual(digest(mac), digest(signature(expires, secret)));
}

export async function login(form: FormData) {
  const secret = process.env.ADMIN_PASSWORD;
  const password = form.get("password");
  if (!adminConfigured() || !secret || typeof password !== "string" ||
    !timingSafeEqual(digest(password), digest(secret))) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return false;
  }

  const expires = String(Date.now() + lifetime * 1000);
  (await cookies()).set(cookieName, `${expires}.${signature(expires, secret)}`, {
    path: "/admin",
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge: lifetime,
  });
  return true;
}

export async function logout() {
  (await cookies()).delete({ name: cookieName, path: "/admin" });
}
