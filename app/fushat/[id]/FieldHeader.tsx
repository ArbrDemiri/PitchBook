"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Bell, ChevronDown, Heart, Menu, Search, X } from "lucide-react";
import { FaFutbol } from "react-icons/fa6";
import type { Field } from "@/lib/data/fields";
import { isFavorite } from "./Gallery";

type Venue = Pick<Field, "name" | "city" | "id">;
type Panel = "search" | "menu" | "account" | "bookings" | "notice";
const linkStyle = "flex items-center gap-2 rounded-lg px-2 py-2.5 text-sm hover:bg-white/10 hover:text-(--mint)";

export default function FieldHeader({ venues }: { venues: Venue[] }) {
  const [panel, setPanel] = useState<Panel | null>(null);
  const [query, setQuery] = useState("");
  const [unread, setUnread] = useState(true);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!panel) return;
    function outside(e: PointerEvent) {
      if (!header.current?.contains(e.target as Node)) setPanel(null);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") setPanel(null);
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [panel]);

  function toggle(value: Panel) {
    setPanel(value === panel ? null : value);
    if (value === "notice") setUnread(false);
    setQuery("");
  }

  const nav = (
    <>
      <Link href="/">Kryefaqja</Link>
      <Link href="/fushat" className="relative font-bold text-(--mint) lg:text-white lg:after:absolute lg:after:inset-x-0 lg:after:-bottom-3 lg:after:h-1 lg:after:rounded-full lg:after:bg-(--mint)">Fushat</Link>
      <button aria-expanded={panel === "bookings"} onClick={() => toggle("bookings")}>Rezervimet e Mia</button>
      <Link href="/rreth-nesh">Rreth Nesh</Link>
      <Link href="/kontakt">Kontakto</Link>
    </>
  );
  const results = panel === "account"
    ? venues.filter(({ id }) => isFavorite(id))
    : venues.filter(({ name, city }) => (name + " " + city).toLowerCase().includes(query.toLowerCase().trim()));

  return (
    <header ref={header} className="relative z-30 border-b border-white/5 bg-linear-to-b from-[#030311] to-[#08071b]">
      <div className="relative mx-auto flex h-[60px] w-[92%] max-w-6xl items-center justify-between lg:w-[90%]">
        <Link href="/" className="flex items-center gap-2 text-xl font-black tracking-tight sm:text-[25px] xl:text-[30px]">
          <FaFutbol className="size-7 text-(--mint) sm:size-10" />
          <span>Pitch<span className="text-(--mint)">Book</span></span>
        </Link>
        <nav className="hidden items-center gap-5 text-sm font-medium lg:ml-auto lg:flex xl:gap-11 xl:text-[15px] [&>*:hover]:text-(--mint)">{nav}</nav>
        <div className="flex items-center gap-1 sm:gap-3 lg:ml-8 xl:ml-14 [&_button:hover]:text-(--mint)">
          <button aria-label="Kërko fusha" aria-expanded={panel === "search"} onClick={() => toggle("search")} className="p-2"><Search size={21} /></button>
          <button aria-label="Njoftimet" aria-expanded={panel === "notice"} onClick={() => toggle("notice")} className="relative p-2">
            <Bell size={21} />
            {unread && <span className="absolute top-1 right-1 size-2.5 rounded-full bg-(--mint)" />}
          </button>
          <button onClick={() => toggle("account")} aria-label="Menyja e vizitorit" aria-expanded={panel === "account"}
            className="flex items-center gap-2 text-sm font-medium sm:border-l sm:border-white/10 sm:pl-4">
            <span className="grid size-8 place-items-center rounded-xl bg-[#6021ef] font-bold">V</span>
            <span className="hidden sm:inline">Vizitor</span><ChevronDown size={15} className="hidden sm:inline" />
          </button>
          <button onClick={() => toggle("menu")} aria-label="Navigimi" aria-expanded={panel === "menu"} className="p-1.5 lg:hidden"><Menu size={22} /></button>
        </div>
        {panel && (
          <div className="absolute top-full right-0 w-80 max-w-full rounded-2xl border border-[#484165] bg-[#15132e] p-5 shadow-xl">
            <button onClick={() => setPanel(null)} aria-label="Mbyll menynë" className="absolute top-3 right-3 p-1"><X size={18} /></button>
            {panel === "menu" && <nav className="flex flex-col items-start gap-4">{nav}</nav>}
            {panel === "notice" && (
              <>
                <strong>Njoftimet</strong>
                <p className="mt-3 text-sm text-slate-300">Oraret shfaqen sipas orës së Shkupit. Për terminet pas mesnatës, kontrollo datën e ditës pasardhëse para konfirmimit.</p>
              </>
            )}
            {panel === "bookings" && (
              <>
                <strong>Rezervimet e Mia</strong>
                <p className="mt-3 text-sm text-slate-300">Për të parë, ndryshuar ose anuluar një rezervim, hap emailin e konfirmimit nga Cal.com.</p>
                <a className={linkStyle + " mt-2 text-(--mint)"} href="https://app.cal.com/bookings/upcoming" target="_blank" rel="noopener noreferrer">Hap llogarinë në Cal.com ↗</a>
              </>
            )}
            {(panel === "search" || panel === "account") && (
              <>
                {panel === "search" ? (
                  <input aria-label="Kërko me emër ose qytet" placeholder="Emri i fushës ose qyteti" value={query} onChange={(e) => setQuery(e.target.value)}
                    className="mb-2 w-[88%] rounded-lg border border-white/25 p-2 text-sm" />
                ) : <h2 className="mb-2 flex items-center gap-2 font-bold"><Heart size={17} /> Të preferuarat</h2>}
                {results.map(({ id, name, city }) => (
                  <Link key={id} href={`/fushat/${id}`} onClick={() => setPanel(null)} className={linkStyle}>{name} · {city}</Link>
                ))}
                {!results.length && <p className="py-3 text-sm text-slate-300">{panel === "account" ? "Nuk ke ruajtur asnjë fushë." : "Nuk u gjet asnjë fushë."}</p>}
                {panel === "account" && <Link href="/admin" className={linkStyle + " mt-2 border-t border-white/15"}>Paneli i administratorit</Link>}
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
