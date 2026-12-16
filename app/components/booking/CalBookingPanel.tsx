import { getCalApi } from "@calcom/embed-react";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { calSelection } from "./schedule";

type Props = {
  fieldId: number;
  calLink: string;
  evening: Date;
  hour: number;
  onBack: () => void;
};

export default function CalBookingPanel({ fieldId, calLink, evening, hour, onBack }: Props) {
  const selection = useMemo(() => calSelection(evening, hour), [evening, hour]);
  const container = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    let disposed = false;
    let unsubscribe: (() => void) | undefined;
    const failed = () => setStatus("failed");
    const timer = window.setTimeout(failed, 15000);

    async function load() {
      const cal = await getCalApi({ namespace: `pitchbook-${fieldId}` });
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
        config: { ...selection, theme: "dark", layout: "month_view" },
      });
      cal("ui", {
        theme: "dark",
        layout: "month_view",
        cssVarsPerTheme: {
          dark: { "cal-brand": "#6ffbd3", "cal-brand-text": "#101e29" },
          light: { "cal-brand": "#295540", "cal-brand-text": "#ffffff" },
        },
      });
    }

    load().catch(failed);
    return () => {
      disposed = true;
      unsubscribe?.();
      window.clearTimeout(timer);
    };
  }, [fieldId, calLink, selection]);

  return (
    <div className="space-y-4">
      {status === "loading" && <p role="status">Po ngarkohet kalendari…</p>}
      {status === "failed" && (
        <p role="alert" className="text-amber-200">
          Kalendari nuk u ngarkua. Provo ta hapësh direkt në Cal.com.
        </p>
      )}
      <div ref={container} hidden={status === "failed"} className="w-full" />
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm font-bold">
        <button type="button" onClick={onBack} className="flex cursor-pointer items-center gap-2 hover:text-[#6ffbd3]">
          <ArrowLeft size={17} /> Ndrysho orarin
        </button>
        <a
          className="inline-flex items-center gap-2 text-[#6ffbd3] hover:underline"
          href={`https://cal.com/${calLink}?${new URLSearchParams(selection)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Hape në Cal.com <ExternalLink size={15} />
        </a>
      </div>
    </div>
  );
}
