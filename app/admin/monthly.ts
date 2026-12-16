import "server-only";
import type { database } from "@/lib/supabase/server";
import { addDays, localTime } from "./dates";

type Report = {
  income: number;
  paid: number;
  confirmed: number;
  cancelled: number;
  noShows: number;
  hours: { hour: string; total: number }[];
  players: { name: string; email: string; total: number }[];
};

export async function readMonthlyReport(
  db: NonNullable<ReturnType<typeof database>>,
  fieldId: number,
  month: string,
): Promise<Report | null> {
  const start = month + "-01";
  const { data, error } = await db.rpc("pitchbook_field_report", {
    p_month: start, p_field: fieldId,
  });
  if (!error) return data;
  if (error.code !== "PGRST202" && error.code !== "42883") return null;

  // Existing Supabase projects can run the app before applying the field-report
  // migration. Never call the old report, which aggregates every venue.
  const end = addDays(start, 32).slice(0, 7) + "-01";
  const totals = { income: 0, paid: 0, confirmed: 0, cancelled: 0, noShows: 0 };
  const hours = new Map<string, number>();
  const visits = new Map<string, Report["players"][number]>();
  const now = Date.now();
  for (let offset = 0; ; ) {
    const { data: rows, count, error: readError } = await db.from("pitchbook_bookings")
      .select("starts_at,status,payment,price_mkd,guest,email", { count: "exact" })
      .eq("field_id", fieldId)
      .gte("evening", start).lt("evening", end)
      .order("starts_at", { ascending: false }).order("uid")
      .range(offset, offset + 249);
    if (readError || !rows || count === null) return null;
    for (const row of rows) {
      if (row.status === "cancelled") totals.cancelled++;
      if (row.status !== "accepted") continue;
      if (row.payment === "no_show") {
        totals.noShows++;
        continue;
      }
      totals.confirmed++;
      if (row.payment === "paid") {
        totals.paid++;
        totals.income += row.price_mkd;
      }
      const instant = new Date(row.starts_at);
      const hour = localTime.format(instant).slice(11);
      hours.set(hour, (hours.get(hour) ?? 0) + 1);
      if (row.email && instant.getTime() <= now) {
        const player = visits.get(row.email) ?? { name: row.guest, email: row.email, total: 0 };
        player.total++;
        visits.set(row.email, player);
      }
    }
    offset += rows.length;
    if (offset >= count) break;
    if (!rows.length) return null;
  }

  return {
    ...totals,
    hours: Array.from(hours, ([hour, total]) => ({ hour, total }))
      .sort((a, b) => b.total - a.total || a.hour.localeCompare(b.hour)).slice(0, 6),
    players: [...visits.values()].filter(p => p.total >= 2)
      .sort((a, b) => b.total - a.total || a.email.localeCompare(b.email)).slice(0, 10),
  };
}
