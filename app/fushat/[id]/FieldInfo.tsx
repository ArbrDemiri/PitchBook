"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Clock, Info, Layers, MapPin, ShieldCheck, Star, Timer, Wallet } from "lucide-react";
import { GiSoccerField } from "react-icons/gi";
import type { Field } from "@/lib/data/fields";
import { openingHours } from "@/app/components/booking/schedule";

const tabs = [
  { id: "pershkrimi", title: "Përshkrimi", icon: Info },
  { id: "pajisjet", title: "Pajisjet", icon: Layers },
  { id: "rregullat", title: "Rregullat", icon: ShieldCheck },
  { id: "vleresimet", title: "Vlerësimet (0)", icon: Star },
];

export default function FieldInfo({ field }: { field: Field }) {
  const [selected, setSelected] = useState("pershkrimi");
  useEffect(() => {
    function fromHash() {
      if (location.hash === "#vleresimet") setSelected("vleresimet");
    }
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);
  const facts = [
    { icon: GiSoccerField, title: "Tipi", text: field.type },
    { icon: MapPin, title: "Qyteti", text: field.city },
    { icon: CalendarDays, title: "Ditët", text: "Çdo ditë" },
    { icon: Clock, title: "Orari", text: openingHours },
    { icon: Timer, title: "Kohëzgjatja", text: "60 minuta" },
    { icon: Wallet, title: "Çmimi", text: field.price + " MKD" },
  ];
  const indoor = field.type === "Indoor";
  const content = {
    pershkrimi: (
      <>
        <h2 className="mb-1 text-[22px] leading-tight font-bold tracking-tight">Rreth Fushës</h2>
        <p>{field.name} është {indoor ? "sallë e mbyllur" : "fushë e hapur"} për futboll në {field.city}.
          {" "}Mblidh ekipin për një ndeshje me miqtë ose për stërvitje. Mund të zgjedhësh një orar prej një ore çdo mbrëmje, nga ora 20:00 deri në 02:00.</p>
      </>
    ),
    pajisjet: (
      <>
        <h2 className="mb-1 text-[22px] font-bold">Pajisjet e fushës</h2>
        <p>Fushë futbolli {indoor ? "e mbyllur" : "në ambient të hapur"}. Për topa, jelekë, dhoma zhveshjeje ose parkim, <a className="text-(--mint) underline" href="/kontakt">na kontakto</a> para rezervimit.</p>
      </>
    ),
    rregullat: (
      <>
        <h2 className="mb-1 text-[22px] font-bold">Rregullat e rezervimit</h2>
        <p>Çdo termin zgjat 60 minuta. Ora 00:00 dhe 01:00 i përkasin datës pasardhëse.
          {" "}{field.calLink ? "Konfirmimi dhe kushtet e anulimit jepen në Cal.com." : "Kjo sallë është në modalitet prove. Rezervimi demo ruhet vetëm në këtë shfletues."}</p>
      </>
    ),
    vleresimet: (
      <>
        <h2 className="mb-1 text-[22px] font-bold">Vlerësimet</h2>
        <p>Ende nuk ka vlerësime për këtë fushë.</p>
      </>
    ),
  };

  return (
    <section id="vleresimet" className="min-w-0 scroll-mt-6 rounded-2xl border border-[#333053] bg-linear-to-r from-[#0f0d25] via-[#080717] to-[#0d0a22]">
      <div className="grid grid-cols-4 gap-1 rounded-xl border border-[#403960] bg-linear-to-r from-[#28244e] to-[#17152f] p-1">
        {tabs.map(({ id, title, icon: Icon }) => (
          <button key={id} aria-pressed={selected === id} aria-controls="field-information"
            onClick={() => {
              setSelected(id);
              if (location.hash) history.replaceState(null, "", location.pathname + location.search);
            }}
            className="flex min-h-10 flex-col items-center justify-center gap-1 rounded-lg py-1.5 text-[10px] min-[370px]:text-[11px] font-medium hover:bg-white/5 aria-pressed:bg-(--mint) aria-pressed:font-bold aria-pressed:text-[#080d19] sm:flex-row sm:gap-2 sm:text-sm">
            <Icon size={21} /> {title}
          </button>
        ))}
      </div>
      <div id="field-information" className="min-h-26 px-3 pt-3 text-[15px] leading-[1.3] text-[#f1effb] sm:pr-16 xl:pr-28">
        {content[selected as keyof typeof content]}
      </div>
      <dl className="grid grid-cols-3 gap-y-4 py-3 sm:grid-cols-6">
        {facts.map(({ title, text, icon: Icon }) => (
          <div key={title} className="relative text-center text-xs after:absolute after:top-3 after:right-0 after:h-9 after:w-px after:bg-white/15 last:after:hidden">
            <dt className="font-semibold">
              <span className="mx-auto mb-1 grid h-9 w-14 place-items-center rounded-xl border border-[#44405f] bg-white/5 text-(--mint)">
                <Icon size={23} />
              </span>
              {title}
            </dt>
            <dd className="mt-0.5 text-slate-200">{text}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
