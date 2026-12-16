import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import Link from "next/link";
import { Goal, LockKeyhole, LogOut } from "lucide-react";
import { database } from "@/lib/supabase/server";
import { ImportWeek } from "./PaymentForm";
import MonthlyReport from "./Report";
import { adminConfigured, isAdmin, login, logout } from "./session";
import { displayBooking, readBookings, type Reservation } from "./bookings";
import { addDays, eveningOf, validDay } from "./dates";
import Reservations from "./Reservations";

export const metadata = {
  title: "Rezervimet | PitchBook",
  robots: { index: false, follow: false },
};

type Query = Promise<{ date?: string; month?: string; error?: string }>;

async function signIn(form: FormData) {
  "use server";
  const success = await login(form);
  redirect(success ? "/admin" : "/admin?error=login");
}

async function signOut() {
  "use server";
  await logout();
  redirect("/admin");
}

function Brand() {
  return (
    <Link href="/" className="inline-flex items-center gap-3 text-2xl font-black tracking-tight">
      <span className="bg-[#b9ef66] p-2 text-[#101e29]"><Goal size={24} /></span>
      <span>Pitch<span className="text-[#b9ef66]">Book</span></span>
    </Link>
  );
}

function Login({ failed }: { failed: boolean }) {
  return (
    <div className="grid min-h-dvh place-items-center px-5 py-10">
      <div className="w-full max-w-md border border-white/10 bg-[#132333] p-7 shadow-2xl sm:p-10">
        <Brand />
        <h1 className="mt-9 text-2xl font-bold">Paneli i administratorit</h1>
        {adminConfigured() ? (
          <form action={signIn} className="mt-6 space-y-4">
            <label className="block text-sm font-medium">
              Fjalëkalimi
              <input type="password" name="password" autoComplete="current-password" required
                className="mt-2 block w-full border border-white/15 bg-[#0b1621] p-3 text-base outline-none focus:border-[#b9ef66]" />
            </label>
            {failed && <p role="alert" className="text-sm text-rose-300">Fjalëkalimi është i pasaktë.</p>}
            <button className="flex w-full cursor-pointer items-center justify-center gap-2 bg-[#b9ef66] p-3 font-bold text-[#101e29] hover:bg-[#d0ff91]">
              <LockKeyhole size={17} /> Hyr në panel
            </button>
          </form>
        ) : (
          <p className="mt-4 text-sm leading-6 text-slate-300">
            Hyrja është e çaktivizuar. Konfiguro fjalëkalimet e veçanta të sallave në server.
          </p>
        )}
      </div>
    </div>
  );
}

async function Admin({ query }: { query: Query }) {
  await connection();
  const session = await isAdmin();
  const params = await query;
  if (!session) return <Login failed={params.error === "login"} />;

  const today = eveningOf(new Date());
  const from = validDay(params.date) ? params.date : today;
  const apiKey = process.env.CALCOM_API_KEY?.trim();
  const month = typeof params.month === "string" && validDay(params.month + "-01")
    ? params.month : from.slice(0, 7);
  const { venue } = session;
  const db = database();
  const items = new Map<string, Reservation>();
  const messages: string[] = [];
  let stored = false;
  let live = false;

  if (apiKey && venue.calLink) {
    try {
      const bookings = await readBookings(apiKey, [venue], from);
      for (const row of bookings) items.set(row.uid, row);
      live = true;
    } catch {
      messages.push("Nuk u ngarkuan rezervimet nga Cal.com.");
    }
  } else if (!venue.calLink) {
    messages.push("Kontrollo linkun dhe ID-në e eventit të kësaj salle në Cal.com.");
  } else if (!db) {
    messages.push("Vendos CALCOM_API_KEY për të lexuar rezervimet nga Cal.com.");
  }

  if (db) {
    const { data, error } = await db.from("pitchbook_bookings")
      .select("uid,field_id,starts_at,ends_at,status,guest,email,phone,payment,notes")
      .eq("field_id", session.scope)
      .gte("evening", from)
      .lt("evening", addDays(from, 7));

    if (error) {
      messages.push("Kontrollo lidhjen me Supabase dhe tabelën pitchbook_bookings.");
    } else {
      stored = true;
      for (const b of data) {
        const row = items.get(b.uid) ?? displayBooking(b);
        items.set(b.uid, { ...row, payment: b.payment, notes: b.notes });
      }
    }
  } else {
    messages.push("Mungon konfigurimi i Supabase.");
  }

  const rows = [...items.values()].sort((a, b) => a.start.localeCompare(b.start));
  if (stored && rows.some(row => !row.payment)) {
    messages.push("Importo javën për të regjistruar pagesat që mungojnë.");
  }
  const warning = live || stored ? "" : messages.join(" ");

  return (
    <>
      <header className="border-b border-white/10 bg-[#0c1823]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Brand />
          <form action={signOut}>
            <button className="flex cursor-pointer items-center gap-2 border border-white/15 px-4 py-2 text-sm font-bold text-slate-200 hover:bg-white/10">
              <LogOut size={16} /> Dil
            </button>
          </form>
        </div>
      </header>
      {stored && <MonthlyReport key={month} month={month} from={from} />}
      {stored && apiKey && venue.calLink && (
        <div className="mx-auto max-w-6xl px-4 pt-5 sm:px-8">
          <ImportWeek from={from} />
        </div>
      )}
      {!warning && messages.length > 0 && (
        <p role="status" className="mx-auto max-w-6xl px-5 pt-4 text-sm text-amber-200">
          {messages.join(" ")}
        </p>
      )}
      <Reservations
        key={venue.id + ":" + from}
        from={from}
        today={today}
        venueName={venue.name}
        rows={rows}
        warning={warning}
      />
    </>
  );
}

export default function AdminPage({ searchParams }: { searchParams: Query }) {
  return (
    <div className="min-h-dvh bg-[#0b1621] text-white">
      <Suspense fallback={<p role="status" className="p-8 text-center">Po ngarkohet paneli…</p>}>
        <Admin query={searchParams} />
      </Suspense>
    </div>
  );
}
