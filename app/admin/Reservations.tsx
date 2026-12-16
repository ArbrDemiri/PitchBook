"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, CircleAlert,
  Clock3, RefreshCw, Search, XCircle,
} from "lucide-react";
import type { Reservation } from "./bookings";
import { addDays } from "./dates";

type Props = {
  from: string;
  today: string;
  venues: { id: number; name: string; connected: boolean }[];
  rows: Reservation[];
  warning: string;
};

const states = {
  accepted: { label: "Konfirmuar", style: "bg-emerald-400/10 text-emerald-300" },
  pending: { label: "Në pritje", style: "bg-amber-300/10 text-amber-200" },
  cancelled: { label: "Anuluar", style: "bg-rose-400/10 text-rose-300" },
  rejected: { label: "Refuzuar", style: "bg-rose-400/10 text-rose-300" },
};
const weekdays = ["Die", "Hën", "Mar", "Mër", "Enj", "Pre", "Sht"];
const months = ["Jan", "Shk", "Mar", "Pri", "Maj", "Qer", "Kor", "Gus", "Sht", "Tet", "Nën", "Dhj"];
const control = "rounded-xl border border-white/10 bg-[#152636] text-sm text-slate-100 outline-none hover:border-white/30 focus-visible:ring-2 focus-visible:ring-[#b9ef66]";
const iconControl = control + " grid size-10 shrink-0 cursor-pointer place-items-center";

function shortDate(date: string) {
  return date.slice(8, 10) + " " + months[Number(date.slice(5, 7)) - 1];
}

function Status({ status }: { status: string }) {
  const entry = states[status as keyof typeof states];
  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${entry?.style ?? "bg-slate-700"}`}>
      <span className="size-1.5 rounded-full bg-current" /> {entry?.label ?? status}
    </span>
  );
}

export default function Reservations({ from, today, venues, rows, warning }: Props) {
  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();
  const [day, setDay] = useState("");
  const [venue, setVenue] = useState("");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const days = Array.from({ length: 7 }, (_, i) => addDays(from, i));
  const connected = venues.filter((v) => v.connected);
  const filtered = rows.filter((row) =>
    (!venue || row.venueId === Number(venue)) &&
    (!status || row.status === status) &&
    `${row.guest} ${row.contact}`.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const visible = filtered.filter((row) => !day || row.day === day);
  const summary = [
    { label: "Gjithsej", count: visible.length, icon: CalendarDays, color: "text-[#b9ef66]" },
    { label: "Konfirmuar", count: visible.filter((r) => r.status === "accepted").length, icon: CheckCircle2, color: "text-emerald-300" },
    { label: "Në pritje", count: visible.filter((r) => r.status === "pending").length, icon: Clock3, color: "text-amber-200" },
    { label: "Anuluar / refuzuar", count: visible.filter((r) => ["cancelled", "rejected"].includes(r.status)).length, icon: XCircle, color: "text-rose-300" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-8 sm:py-10">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Rezervimet</h1>
          <p className="mt-2 text-sm text-slate-400">
            Cal.com · {connected.length} nga {venues.length} salla të lidhura
          </p>
        </div>
        <button onClick={() => startRefresh(() => router.refresh())} aria-label="Rifresko" disabled={refreshing}
          className={control + " flex cursor-pointer items-center gap-2 p-3 font-semibold disabled:opacity-70"}>
          <RefreshCw size={17} className={refreshing ? "motion-safe:animate-spin" : ""} />
          <span className="hidden sm:block">{refreshing ? "Po rifreskohet…" : "Rifresko"}</span>
        </button>
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-2">
        <a href={`/admin?date=${addDays(from, -7)}`} aria-label="Java e kaluar" className={iconControl}><ChevronLeft size={18} /></a>
        <input type="date" aria-label="Fillimi i javës" value={from} min="2000-01-01" max="2099-12-31"
          className={control + " h-10 min-w-0 cursor-pointer px-2 [color-scheme:dark]"}
          onChange={(e) => { if (e.target.value && e.target.validity.valid) router.push("/admin?date=" + e.target.value); }} />
        <a href={`/admin?date=${addDays(from, 7)}`} aria-label="Java tjetër" className={iconControl}><ChevronRight size={18} /></a>
        <a href="/admin" className={control + " px-3 py-2.5"}>Sot</a>
        <span className="ml-auto text-xs text-slate-400">Ora e Shkupit · 00:00–02:00 i përket mbrëmjes së kaluar</span>
      </div>

      {warning ? (
        <div role="alert" className="mt-6 flex gap-3 rounded-2xl border border-amber-300/20 bg-amber-200/5 p-5 text-amber-100">
          <CircleAlert className="shrink-0" size={20} /> {warning}
        </div>
      ) : (
        <>
          <div className="mt-4 grid grid-cols-7 gap-1 sm:gap-3">
            {days.map((date) => (
              <button key={date} aria-pressed={day === date} onClick={() => setDay(day === date ? "" : date)}
                className={control + " group flex cursor-pointer flex-col items-center gap-1 py-3 aria-pressed:border-[#b9ef66] aria-pressed:bg-[#b9ef66] aria-pressed:text-[#0b1621]"}>
                <span className="text-xs">{weekdays[new Date(date).getUTCDay()]}</span>
                <span className={`text-xl font-bold ${date === today ? "text-[#b9ef66] group-aria-pressed:text-[#0b1621]" : ""}`}>{date.slice(-2)}</span>
                <span className="text-[11px] sm:text-xs">{months[Number(date.slice(5, 7)) - 1]}</span>
                <span className="mt-1 rounded-md bg-black/15 px-2 py-0.5 text-xs">{filtered.filter((r) => r.day === date).length}</span>
              </button>
            ))}
          </div>
          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
            {summary.map(({ label, count, icon: Icon, color }) => (
              <div key={label} className="flex items-center justify-between gap-1 rounded-2xl border border-white/10 bg-[#101f2c] p-3 sm:p-5">
                <div><p className="text-xs text-slate-300 sm:text-sm">{label}</p><strong className="text-2xl tabular-nums">{count}</strong></div>
                <Icon size={22} className={color} />
              </div>
            ))}
          </div>

          <section className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-[#101f2c]">
            <div className="flex flex-wrap items-center gap-3 p-4 sm:p-5">
              <h2 className="mr-auto text-lg font-semibold">{day ? shortDate(day) : `${shortDate(from)} – ${shortDate(days[6])}`}</h2>
              {day && <button className="cursor-pointer text-sm text-[#b9ef66]" onClick={() => setDay("")}>Tërë java</button>}
              <div className="grid w-full grid-cols-2 gap-2 md:flex md:w-auto">
                <label className="relative col-span-2">
                  <Search size={17} className="absolute top-3 left-3 text-slate-400" />
                  <input type="search" aria-label="Kërko klientin" placeholder="Kërko klientin" value={search}
                    onChange={(e) => setSearch(e.target.value)} className={control + " h-10 w-full pr-2 pl-10"} />
                </label>
                <select aria-label="Salla" className={control + " h-10 px-2"} value={venue} onChange={(e) => setVenue(e.target.value)}>
                  <option value="">Të gjitha sallat</option>
                  {venues.map(v => <option key={v.id} value={v.id} disabled={!v.connected}>{v.name}{!v.connected && " · Demo"}</option>)}
                </select>
                <select aria-label="Statusi" className={control + " h-10 px-2"} value={status} onChange={(e) => setStatus(e.target.value)}>
                  <option value="">Të gjitha statuset</option>
                  {Object.entries(states).map(([key, entry]) => <option key={key} value={key}>{entry.label}</option>)}
                </select>
              </div>
            </div>
            <div className="hidden grid-cols-[1fr_1fr_1.5fr_1fr] gap-3 bg-white/5 px-6 py-3 text-xs font-semibold tracking-wide text-slate-300 uppercase md:grid">
              <span>Data dhe ora</span><span>Salla</span><span>Klienti</span><span>Statusi</span>
            </div>
            <ul className="divide-y divide-white/10">
              {visible.map((row) => (
                <li key={row.uid} className="grid grid-cols-[1fr_auto] items-center gap-3 px-4 py-4 text-sm md:grid-cols-[1fr_1fr_1.5fr_1fr] md:px-6">
                  <div>
                    <p className="font-bold tabular-nums">{row.start.slice(11)} – {row.end.slice(11)}</p>
                    <p className="text-xs text-slate-400">{shortDate(row.start)}</p>
                  </div>
                  <span className="font-semibold">{venues.find((v) => v.id === row.venueId)?.name}</span>
                  <div className="min-w-0 wrap-anywhere">
                    <p>{row.guest}</p>
                    <p className="text-xs text-slate-400">{row.contact}</p>
                  </div>
                  <div><Status status={row.status} /></div>
                </li>
              ))}
            </ul>
            {!visible.length && <p className="px-5 py-12 text-center text-slate-300">Nuk ka rezervime për këtë përzgjedhje.</p>}
          </section>
        </>
      )}
      <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-400">
        {venues.map((v) => (
          <span key={v.id} className="flex items-center gap-2">
            <span className={`size-2 rounded-full ${v.connected ? "bg-[#b9ef66]" : "bg-slate-500"}`} />
            {v.name} · {v.connected ? "Cal.com" : "Demo"}
          </span>
        ))}
      </div>
    </div>
  );
}
