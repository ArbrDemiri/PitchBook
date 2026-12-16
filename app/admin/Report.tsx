import { ChartNoAxesCombined } from "lucide-react";
import { database } from "@/lib/supabase/server";

type Report = {
  income: number;
  paid: number;
  confirmed: number;
  cancelled: number;
  noShows: number;
  hours: {hour: string; total: number}[];
  players: {name: string; email: string; total: number}[];
};

export default async function MonthlyReport({ month, from }: { month: string; from: string }) {
  const db = database();
  if (!db) return null;
  const { data, error } = await db.rpc("pitchbook_report", { p_month: month + "-01" });
  const report: Report | null = error ? null : data;
  return (
    <section className="mx-auto max-w-6xl px-4 pt-6 sm:px-8">
      <div className="rounded-2xl border border-white/10 bg-[#101f2c] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-bold"><ChartNoAxesCombined size={20} className="text-[#b9ef66]"/> Raporti mujor</h2>
          <form action="/admin" className="flex flex-wrap gap-2 text-sm">
            <input type="hidden" name="date" value={from} />
            <input type="month" name="month" aria-label="Muaji i raportit" required defaultValue={month}
              className="min-w-0 rounded-lg bg-[#1a3041] px-2 py-1.5 [color-scheme:dark]" />
            <button className="cursor-pointer rounded-lg border border-white/20 px-3 py-1.5">Shfaq</button>
          </form>
        </div>
        {!report ? <p role="alert" className="mt-3 text-sm text-amber-200">Raporti nuk u ngarkua. Kontrollo Supabase.</p> : (
          <>
            <div className="my-4 grid grid-cols-2 gap-4 sm:grid-cols-[1.4fr_1fr_1fr_1fr_1fr]">
              {[
                ["Arkëtime", report.income.toLocaleString("en-US") + " MKD"], ["Paguar", report.paid],
                ["Konfirmuar", report.confirmed], ["Anuluar", report.cancelled], ["Nuk erdhi", report.noShows],
              ].map(([label,value]) => (
                <div key={label} className="first:col-span-2 first:text-[#b9ef66] sm:first:col-span-1">
                  <p className="text-xs text-slate-300">{label}</p>
                  <strong className="text-xl tabular-nums">{value}</strong>
                </div>
              ))}
            </div>
            <div className="grid gap-5 border-t border-white/10 pt-4 text-sm sm:grid-cols-2">
              <div>
                <h3 className="mb-2 font-bold">Oraret më të zëna</h3>
                {!report.hours.length && <p className="text-slate-400">Nuk ka termine të konfirmuara.</p>}
                {report.hours.map(({hour,total}) => <div key={hour} className="flex items-center gap-3 py-1 tabular-nums">
                  {hour}<span className="flex-1 rounded bg-white/5"><span className="block h-2 rounded bg-[#6ffbd3]" style={{width: total / report.hours[0].total * 100 + "%"}}/></span>{total}
                </div>)}
              </div>
              <div>
                <h3 className="mb-2 font-bold">Klientët e rregullt</h3>
                {!report.players.length && <p className="text-slate-400">Asnjë klient me dy ose më shumë vizita.</p>}
                {report.players.map(({name,email,total}) => <div key={email} className="flex justify-between gap-2 py-1">
                  <span className="min-w-0 wrap-anywhere">{name} <span className="text-xs text-slate-400">{email}</span></span>
                  <strong>{total}</strong>
                </div>)}
              </div>
            </div>
            <p className="mt-4 text-xs leading-5 text-slate-400">Muaji llogaritet sipas mbrëmjes së lojës në Shkup. Arkëtimet përfshijnë vetëm terminet e konfirmuara dhe të paguara në Supabase.</p>
          </>
        )}
      </div>
    </section>
  );
}
