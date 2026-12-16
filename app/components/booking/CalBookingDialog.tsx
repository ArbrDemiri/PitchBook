"use client";

import { getCalApi } from "@calcom/embed-react";
import { CalendarDays, ExternalLink, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Field } from "@/lib/data/fields";

type Props = {
  field: Field;
  calLink: string;
  onClose: () => void;
};

export default function CalBookingDialog({ field, calLink, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    dialog.current?.showModal();
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";

    let disposed = false;
    let unsubscribe: (() => void) | undefined;
    const failed = () => setStatus("failed");
    const timer = window.setTimeout(failed, 15000);

    async function load() {
      const cal = await getCalApi({ namespace: `pitchbook-${field.id}` });
      if (disposed || !container.current) return;

      const ready = () => {
        window.clearTimeout(timer);
        setStatus("ready");
      };
      cal("on", { action: "linkReady", callback: ready });
      cal("on", { action: "linkFailed", callback: failed });
      unsubscribe = () => {
        cal("off", { action: "linkReady", callback: ready });
        cal("off", { action: "linkFailed", callback: failed });
      };
      cal("inline", {
        elementOrSelector: container.current,
        calLink,
        config: { theme: "dark", layout: "month_view" },
      });
      cal("ui", {
        theme: "dark",
        layout: "month_view",
        cssVarsPerTheme: {
          dark: { "cal-brand": "#b9ef66", "cal-brand-text": "#101e29" },
          light: { "cal-brand": "#295540", "cal-brand-text": "#ffffff" },
        },
      });
    }

    load().catch(failed);
    return () => {
      disposed = true;
      unsubscribe?.();
      window.clearTimeout(timer);
      root.style.overflow = overflow;
    };
  }, [field.id, calLink]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="cal-booking-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}
      className="fixed inset-0 m-auto max-h-[94dvh] w-[min(72rem,96vw)] max-w-none overscroll-contain rounded-3xl border border-white/15 bg-[#0c1926] text-white shadow-2xl backdrop:bg-[#020912]/75 backdrop:backdrop-blur-sm"
    >
      <div className="p-3 sm:p-6">
        <header className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 id="cal-booking-title" className="flex items-center gap-2 text-xl font-bold">
              <CalendarDays className="text-[#b9ef66]" />
              Rezervo · {field.name}
            </h2>
            <p className="mt-1 text-sm text-slate-300">{field.city} · {field.price} MKD/orë</p>
          </div>
          <button
            type="button"
            aria-label="Mbyll"
            onClick={() => dialog.current?.close()}
            className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-white/5 hover:bg-white/15"
          >
            <X size={19} />
          </button>
        </header>
        {status === "loading" && <p role="status">Po ngarkohet kalendari…</p>}
        {status === "failed" && (
          <p role="alert" className="text-amber-200">
            Kalendari nuk u ngarkua. Provo ta hapësh direkt në Cal.com.
          </p>
        )}
        <div ref={container} hidden={status === "failed"} className="w-full" />
        <a
          className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#b9ef66] hover:underline"
          href={`https://cal.com/${calLink}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Hape në Cal.com <ExternalLink size={15} />
        </a>
      </div>
    </dialog>
  );
}
