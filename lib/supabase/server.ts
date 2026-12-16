import "server-only";
import { createClient } from "@supabase/supabase-js";
import { fields } from "@/lib/data/fields";

// Never share this client with user sessions or put a privileged key in NEXT_PUBLIC_*.
export function database() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY)?.trim();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
}

export function venues() {
  const list = fields.map(({ id, name, calLink, price }) => ({
    id, name, calLink, price,
    eventTypeId: Number(process.env[`CALCOM_EVENT_ID_${id}`]) || undefined,
  }));

  // Reject ambiguous mappings before a request narrows the list to one venue.
  return list.map(v => {
    const duplicate = list.some(other => other.id !== v.id && (
      (v.eventTypeId && v.eventTypeId === other.eventTypeId) ||
      (v.calLink && v.calLink.toLowerCase() === other.calLink?.toLowerCase())
    ));
    const missingTeamId = v.calLink?.startsWith("team/") && !v.eventTypeId;
    return duplicate || missingTeamId ? { ...v, calLink: undefined } : v;
  });
}
