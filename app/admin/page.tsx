import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import Link from "next/link";
import { Goal, LockKeyhole, LogOut } from "lucide-react";
import { fields } from "@/lib/data/fields";
import { adminConfigured, isAdmin, login, logout } from "./session";
import { readBookings, type Reservation } from "./bookings";
import { eveningOf, validDay } from "./dates";
import Reservations from "./Reservations";

export const metadata = {
  title: "Rezervimet | PitchBook",
  robots: { index: false, follow: false },
};

type Query = Promise<{ date?: string; error?: string }>;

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
            Hyrja është e çaktivizuar. Administratori duhet të konfigurojë fjalëkalimin në server.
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

  const scopedFields =
    session.scope === "all"
      ? fields
      : fields.filter((field) => field.id === session.scope);

  const venues = scopedFields.map(({ id, name, calLink }) => ({
    id, name, calLink,
    eventTypeId: Number(process.env[`CALCOM_EVENT_ID_${id}`]) || undefined,
  }));
  const connected = venues.filter((venue) => venue.calLink);

  let rows: Reservation[] = [];
  let warning = "";
  if (!apiKey) {
    warning = "Vendos CALCOM_API_KEY në server për të lexuar rezervimet nga Cal.com.";
  } else if (!connected.length) {
    warning = "Lidh të paktën një sallë me Cal.com për të parë rezervimet.";
  } else if (connected.some((v) => v.calLink?.startsWith("team/") && !v.eventTypeId)) {
    warning = "Për çdo sallë me lidhje ekipi duhet ID-ja e eventit në Cal.com.";
  } else {
    try {
      rows = await readBookings(apiKey, connected, from);
    } catch {
      warning = "Rezervimet nuk u ngarkuan. Kontrollo çelësin dhe lidhjen me Cal.com, pastaj provo përsëri.";
    }
  }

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
      <Reservations
        key={from}
        from={from}
        today={today}
        venues={venues.map(({ id, name, calLink }) => ({ id, name, connected: !!calLink }))}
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