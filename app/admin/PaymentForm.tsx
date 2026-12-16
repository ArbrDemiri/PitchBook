"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronDown, NotebookPen } from "lucide-react";
import { importWeek, saveDetails } from "./actions";
import type { Reservation } from "./bookings";

const options = { unpaid: "Pa paguar", paid: "Paguar", no_show: "Nuk erdhi" };
const button = "cursor-pointer rounded-xl bg-[#b9ef66] px-4 py-2 text-sm font-bold text-[#0b1621] disabled:opacity-50";

export function ImportWeek({ from }: { from: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button type="button" className={button} disabled={pending} onClick={async () => {
        setPending(true);
        try {
          const result = await importWeek(from);
          setMessage(result.error || `U kontrolluan ${result.count} rezervime.`);
          if (!result.error) router.refresh();
        } catch { setMessage("Importi dështoi."); }
        finally { setPending(false); }
      }}>{pending ? "Po importohen…" : "Importo javën nga Cal.com"}</button>
      <span className="text-xs text-slate-300" role="status">{message}</span>
    </div>
  );
}

export default function PaymentForm({ row }: { row: Reservation }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  if (!row.payment) return <p className="col-span-full text-xs text-amber-200">Importo javën për të shtuar pagesa dhe shënime.</p>;

  return (
    <details className="col-span-full rounded-xl border border-white/10 bg-black/10">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-300">
        <NotebookPen size={15} />
        <span className={row.payment === "paid" ? "text-[#b9ef66]" : "text-white"}>{options[row.payment]}</span>
        <span className="truncate">{row.notes || "Shto shënim"}</span>
        <ChevronDown className="ml-auto shrink-0" size={15} />
      </summary>
      <form className="grid gap-3 p-3 sm:grid-cols-[160px_1fr_auto] sm:items-end" onSubmit={async e => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        setPending(true);
        try {
          const problem = await saveDetails(row.uid, String(form.get("payment")), String(form.get("notes")));
          setMessage(problem || "Ndryshimet u ruajtën.");
          if (!problem) router.refresh();
        } catch { setMessage("Lidhja dështoi. Provo përsëri."); }
        finally { setPending(false); }
      }} onChange={() => setMessage("")}>
        <label className="text-xs">Pagesa dhe prania
          <select name="payment" defaultValue={row.payment} disabled={pending}
            className="mt-1 block h-10 w-full rounded-lg border border-white/15 bg-[#152636] px-2 text-sm">
            {Object.entries(options).map(([key, value]) => <option key={key} value={key}>{value}</option>)}
          </select>
        </label>
        <label className="min-w-0 text-xs">Shënim privat
          <textarea name="notes" rows={1} disabled={pending} maxLength={1000} defaultValue={row.notes}
            className="mt-1 block min-h-10 w-full rounded-lg border border-white/15 bg-[#152636] p-2 text-sm"/>
        </label>
        <button className={button} disabled={pending}>{pending ? "Po ruhet…" : "Ruaj"}</button>
        {message && <p role="status" className="col-span-full text-xs text-slate-200">{message}</p>}
      </form>
    </details>
  );
}
