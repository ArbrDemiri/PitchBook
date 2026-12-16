"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowRight, Calendar, CalendarDays, Check, ChevronDown } from "lucide-react";
import type { Field } from "@/lib/data/fields";
import {
  availableHours, dateLabel, eveningHours, firstBookableDay, monthLabel,
  overnightHours, slotDate, slotLabel,
} from "./schedule";
import BookingCalendar from "./BookingCalendar";
import BookingDialog from "./BookingDialog";

const days = ["E diel", "E hënë", "E martë", "E mërkurë", "E enjte", "E premte", "E shtunë"];
const hours = [...eveningHours, ...overnightHours];

function readSchedule(field: Field, date: Date) {
  const earliest = firstBookableDay();
  try {
    return { date, earliest, available: availableHours(date, field.calLink ? undefined : field.id) };
  } catch {
    return { date, earliest, available: null };
  }
}

function Picker({ field }: { field: Field }) {
  const [{ date, earliest, available }, setSchedule] = useState(() => readSchedule(field, firstBookableDay()));
  const [chosen, setChosen] = useState<number | null>(null);
  const [checkout, setCheckout] = useState<{ date: Date; hour: number } | null>(null);
  const [open, setOpen] = useState(false);
  const picker = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const selectionExpired = chosen !== null && !available?.includes(chosen);
  const hour = selectionExpired ? undefined : chosen ?? available?.[0];
  const actual = hour === undefined ? date : slotDate(date, hour);

  useEffect(() => {
    const refresh = () => setSchedule(readSchedule(field, date));
    const timer = window.setInterval(refresh, 30000);
    window.addEventListener("storage", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("storage", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [date, field]);

  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (!picker.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  function closeCalendar() {
    setOpen(false);
    toggle.current?.focus();
  }

  function reserve() {
    const current = readSchedule(field, date);
    setSchedule(current);
    if (hour !== undefined && current.available?.includes(hour)) setCheckout({ date, hour });
  }

  return (
    <>
      <div ref={picker} className="relative mt-3" onKeyDown={(e) => { if (e.key === "Escape") closeCalendar(); }}>
        <h3 className="mb-1.5 text-[17px] font-bold">Zgjidh Datën</h3>
        <button ref={toggle} type="button" aria-expanded={open} aria-label={`Zgjidh datën, ${dateLabel(date)}`}
          onClick={() => setOpen(!open)}
          className="flex h-10 w-full items-center gap-1.5 @[280px]:gap-3 rder-white/20 bg-[#202734]/80 px-2 text-xs @[280px]:px-3 @[280px]:text-sm font-medium hover:border-[#b9ef66]">
          <CalendarDays size={19} />
          {days[date.getDay()]}, {date.getDate()} {monthLabel(date)}
          <ChevronDown size={20} className="ml-auto" />
        </button>
        {open && (
          <div className="absolute top-full z-10 mt-1 w-full">
            <BookingCalendar date={date} earliest={earliest} onSelect={(next) => {
              setSchedule(readSchedule(field, next));
              setChosen(null);
              closeCalendar();
            }} />
          </div>
        )}
      </div>

      <fieldset className="mt-3">
        <legend className="mb-1.5 text-[17px] font-bold">Zgjidh Orën</legend>
        <div className="grid grid-cols-3 gap-1.5">
          {hours.map((time) => (
            <button key={time} type="button" aria-pressed={hour === time}
              disabled={!available?.includes(time)}
              aria-label={slotLabel(time)}
              onClick={() => setChosen(time)}
              className="h-9 rder border-white/20 bg-[#202734]/80 text-[15px] font-medium tabular-nums enabled:hover:border-[#b9ef66] disabled:opacity-45 disabled:line-through aria-pressed:border-[#b9ef66] aria-pressed:bg-[#b9ef66] aria-pressed:font-extrabold aria-pressed:text-[#101e29]">
              {slotLabel(time).slice(0, 5)}
              {overnightHours.includes(time) && <sup className="ml-0.5 text-[10px]">+1</sup>}
            </button>
          ))}
        </div>
        <p className="mt-1.5 text-xs text-[#B7D894]">+1 · Pas mesnatës, {dateLabel(slotDate(date, 0))}</p>
      </fieldset>
      {hour === undefined && (
        <p role="alert" className="mt-2 text-sm text-amber-100">
          {!available ? "Lejo ruajtjen në shfletues për rezervimin ." :
            available.length ? "Ky orar nuk është më i lirë. Zgjidh një orar tjetër." :
              "Nuk ka orare të lira. Zgjidh një datë tjetër."}
        </p>
      )}

      <div aria-live="polite" className="mt-4 /15 bg-[#36415A]/80 px-4 py-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold">Çmimi</h3><span className="text-sm">1 orë</span>
        </div>
        <p className="mb-1.5 text-[27px] leading-tight font-extrabold tracking-tight">{field.price.toLocaleString("en-US")} MKD</p>
        <dl className="text-xs @[280px]:text-sm font-medium">
          <div className="flex justify-between border-t border-white/20 py-1.5"><dt>Data</dt><dd>{dateLabel(actual)}</dd></div>
          <div className="flex justify-between border-t border-white/20 py-1.5"><dt>Ora</dt><dd>{hour === undefined ? "—" : slotLabel(hour)}</dd></div>
          <div className="flex justify-between gap-2 border-t border-white/20 pt-1.5">
            <dt>Disponueshmëria</dt>
            <dd className="flex items-center gap-1 text-right font-bold text-[#b9ef66]">
              {hour === undefined ? "—" : field.calLink ? "Shih në Cal.com" : <><Check size={16} /> E lirë </>}
            </dd>
          </div>
        </dl>
      </div>
      <button
        type="button"
        onClick={reserve}
        disabled={hour === undefined}
        aria-haspopup="dialog"
        className="mt-5 flex h-[50px] w-full items-center justify-center gap-3  bg-(--mint) text-[17px] font-extrabold text-[#101e29] hover:brightness-110 disabled:opacity-50"
      >
        <Calendar size={23} />
        Rezervo Tani
        <ArrowRight size={22} />
      </button>
      {checkout && <BookingDialog field={field} date={checkout.date} hour={checkout.hour}
        onClose={() => {
          setCheckout(null);
          const updated = readSchedule(field, date);
          if (!updated.available?.includes(checkout.hour)) setChosen(null);
          setSchedule(updated);
        }} />}
    </>
  );
}

// The local  store and the current evening are only available in the browser.
const subscribe = () => () => { };

export default function BookingPanel({ field }: { field: Field }) {
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  return (
    <section className="@container order border-white/15 bg-linear-to-br from-[#295540] via-[#293D40] to-[#202734] p-5 text-white sm:p-[22px]">
      <h2 className="flex items-center gap-3 text-2xl leading-tight font-extrabold tracking-tight">
        <Calendar size={27} /> Rezervo Fushën
      </h2>
      {mounted ? <Picker field={field} /> : <p role="status" className="mt-3 min-h-120">Po ngarkohen oraret…</p>}
    </section>
  );
}