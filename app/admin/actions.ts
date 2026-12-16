"use server";

import { database, venues } from "@/lib/supabase/server";
import { isAdmin } from "./session";
import { readSnapshots } from "./bookings";
import { validDay } from "./dates";

export async function importWeek(from: string) {
  if (!(await isAdmin())) return { error: "Hyr sërish në panel." };
  const db = database();
  const key = process.env.CALCOM_API_KEY?.trim();
  if (!db || !key || !validDay(from)) return { error: "Kontrollo konfigurimin e Cal.com dhe Supabase." };
  try {
    const rows = await readSnapshots(key, venues().filter(v => v.calLink), from);
    const { error } = await db.rpc("pitchbook_sync", { p_rows: rows });
    if (!error) return { count: rows.length };
  } catch {
    // API errors may contain private details.
  }
  return { error: "Importi dështoi. Provo përsëri." };
}

export async function saveDetails(uid: string, payment: string, notes: string) {
  if (!(await isAdmin())) return "Hyr sërish në panel.";
  const db = database();
  if (!db || typeof uid !== "string" || !uid || uid.length > 180 || typeof notes !== "string"
    || notes.length > 1000 || !["paid", "unpaid", "no_show"].includes(payment)) return "Të dhëna të pavlefshme.";
  const { data, error } = await db.from("pitchbook_bookings")
    .update({ payment, notes: notes.trim() }).eq("uid", uid).select("uid").maybeSingle();
  if (error || !data) return "Nuk u ruajt. Rifresko rezervimet dhe provo përsëri.";
  return null;
}
