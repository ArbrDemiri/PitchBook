import { createHmac, timingSafeEqual } from "node:crypto";
import { venueFor, type Snapshot, type Venue } from "./bookings";

export function validSignature(bytes: Uint8Array, signature: string | null, key: string) {
  if (!key || !signature || !/^[a-f0-9]{64}$/i.test(signature)) return false;
  const expected = createHmac("sha256", key).update(bytes).digest();
  return timingSafeEqual(expected, Buffer.from(signature, "hex"));
}

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function object(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null ? value as Record<string, unknown> : {};
}

const triggers = ["BOOKING_CREATED", "BOOKING_CANCELLED", "BOOKING_RESCHEDULED", "BOOKING_REJECTED", "BOOKING_REQUESTED"];

export function webhookBooking(input: unknown, venues: Venue[]): Snapshot | null {
  const envelope = object(input);
  const trigger = text(envelope.triggerEvent);
  if (!trigger) throw new Error("Invalid event");
  if (!triggers.includes(trigger)) return null;
  const p = object(envelope.payload);
  const type = object(p.eventType);
  const organizer = object(p.organizer);
  const venue = venueFor({
    eventType: { id: Number(p.eventTypeId ?? type.id), slug: text(type.slug) || text(p.type) || text(p.eventTypeSlug) },
    hosts: [{ username: text(organizer.username) }],
  }, venues);
  if (!venue) return null;

  const uid = text(p.uid);
  const start = new Date(text(p.startTime));
  const end = new Date(text(p.endTime));
  const at = new Date(text(envelope.createdAt));
  if (!uid || uid.length > 180 || !Number.isFinite(+at) || !(end > start) || !venue.price) {
    throw new Error("Invalid booking");
  }

  const attendee = object(Array.isArray(p.attendees) ? p.attendees[0] : null);
  const status = text(p.status).toLowerCase();
  const result = trigger === "BOOKING_CANCELLED" ? "cancelled"
    : trigger === "BOOKING_REJECTED" ? "rejected"
    : trigger === "BOOKING_REQUESTED" ? "pending"
    : status || (p.requiresConfirmation ? "pending" : "accepted");
  if (!["accepted", "pending", "cancelled", "rejected"].includes(result)) throw new Error("Invalid status");
  return {
    uid, field_id: venue.id, price_mkd: venue.price,
    starts_at: start.toISOString(), ends_at: end.toISOString(), event_at: at.toISOString(),
    guest: text(attendee.name) || "Pa emër", email: text(attendee.email) || null,
    phone: text(attendee.phoneNumber) || text(p.smsReminderNumber) || null,
    status: result,
    old_uid: trigger === "BOOKING_RESCHEDULED" ? text(p.rescheduleUid) || text(p.rescheduledFromUid) || undefined : undefined,
  };
}
