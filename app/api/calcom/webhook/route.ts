import { validSignature, webhookBooking } from "@/app/admin/webhook";
import { database, venues } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const key = process.env.CALCOM_WEBHOOK_SECRET?.trim();
  const db = database();
  if (!key || !db) return new Response(null, { status: 503 });
  const limit = 512 * 1024;
  if (Number(request.headers.get("content-length")) > limit) return new Response(null, { status: 413 });
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.length > limit) return new Response(null, { status: 413 });
  if (!validSignature(bytes, request.headers.get("x-cal-signature-256"), key)) {
    return new Response(null, { status: 401 });
  }
  let row;
  try {
    row = webhookBooking(JSON.parse(new TextDecoder().decode(bytes)), venues());
  } catch {
    return new Response(null, { status: 400 });
  }
  if (!row) return Response.json({ ignored: true });
  const { error } = await db.rpc("pitchbook_sync", { p_rows: [row] });
  return new Response(null, { status: error ? 503 : 204 });
}
