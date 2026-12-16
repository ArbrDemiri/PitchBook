"use server";

import { database } from "@/lib/supabase/server";
import { isAdmin } from "./session";
import { readSnapshots } from "./bookings";
import { validDay } from "./dates";

export async function importWeek(from: string) {
  const session = await isAdmin();
  if (!session) return { error: "Hyr sërish në panel." };
  const db = database();
  const key = process.env.CALCOM_API_KEY?.trim();
  if (!db || !key || !validDay(from) || !session.venue.calLink) {
    return { error: "Kontrollo datën dhe konfigurimin e sallës." };
  }
  try {
    const rows = await readSnapshots(key, [session.venue], from);
    const { error } = await db.rpc("pitchbook_sync", { p_rows: rows });
    if (!error) return { count: rows.length };
  } catch {
    return { error: "Nuk u lexuan rezervimet nga Cal.com." };
  }
  return { error: "Importi në Supabase dështoi." };
}

export async function saveDetails(uid: string, payment: string, notes: string) {
  const session = await isAdmin();
  if (!session) return "Hyr sërish në panel.";
  const db = database();
  if (!db || typeof uid !== "string" || !uid || uid.length > 180 ||
      typeof notes !== "string" || notes.length > 1000 ||
      !["paid", "unpaid", "no_show"].includes(payment)) {
    return "Kontrollo të dhënat dhe konfigurimin.";
  }

  const { data, error } = await db.from("pitchbook_bookings")
    .update({ payment, notes: notes.trim() })
    .eq("field_id", session.scope)
    .eq("uid", uid)
    .select("uid").maybeSingle();

  return error || !data ? "Nuk u ruajt. Rifresko panelin." : null;
}
