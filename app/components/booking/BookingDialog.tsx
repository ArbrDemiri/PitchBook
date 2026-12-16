import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowLeft, ArrowRight, Banknote, CalendarCheck, Check, CircleCheck, X,
} from "lucide-react";
import type { Field } from "@/lib/data/fields";
import CalBookingPanel from "./CalBookingPanel";
import { dateLabel, openingHours, reserveSlot, slotDate, slotLabel } from "./schedule";

const steps = ["Data & Ora", "Të Dhënat", "Pagesa", "Konfirmimi"];
const primary =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-3 rounded-xl bg-[#b9ef66] px-5 font-bold text-[#101e29] transition hover:bg-[#c8f57f] disabled:cursor-not-allowed disabled:opacity-50";
const input =
  "mt-2 block w-full rounded-xl border border-white/15 bg-[#36415A] px-4 py-3 text-base text-white outline-none focus:border-[#b9ef66]";

function Progress({ step }: { step: number }) {
  return (
    <ol className="relative my-3 flex sm:my-6" aria-label="Hapat e rezervimit">
      <li aria-hidden="true" className="absolute top-4 right-[12.5%] left-[12.5%] h-px bg-slate-600">
        <div className="h-full bg-[#b9ef66]" style={{ width: `${step * 100 / (steps.length - 1)}%` }} />
      </li>
      {steps.map((label, index) => (
        <li
          key={label}
          aria-current={index === step ? "step" : undefined}
          className={`relative flex flex-1 flex-col items-center gap-2 text-[11px] font-bold sm:text-sm ${index <= step ? "text-[#b9ef66]" : "text-slate-300"}`}
        >
          <span className={`grid size-8 place-items-center rounded-full text-base text-[#101e29] ring-4 ring-[#202734] ${index <= step ? "bg-[#b9ef66]" : "bg-slate-400"}`}>
            {index < step ? <Check size={18} /> : index + 1}
          </span>
          {label}
        </li>
      ))}
    </ol>
  );
}

type BookingDialogProps = {
  field: Field;
  date: Date;
  hour: number;
  onClose: () => void;
};

export default function BookingDialog({ field, date, hour, onClose }: BookingDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    dialog.current?.showModal();
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    return () => { root.style.overflow = overflow; };
  }, []);

  useEffect(() => {
    dialog.current?.scrollTo(0, 0);
    dialog.current?.focus();
  }, [step]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (field.calLink) return;
    if (step === 1) {
      setStep(2);
      return;
    }
    try {
      if (!reserveSlot(field.id, date, hour)) {
        setError("Ky orar nuk është më i lirë. Zgjidh një orar tjetër.");
        setStep(1);
        return;
      }
      setStep(3);
    } catch {
      setError("Rezervimi nuk u ruajt. Lejo ruajtjen e të dhënave në shfletues dhe provo përsëri.");
    }
  }

  const showCal = !!field.calLink;
  const summary = (
    <p className="flex items-center gap-2 text-sm font-semibold text-[#b9ef66]">
      <CalendarCheck size={18} />
      {dateLabel(slotDate(date, hour))} · {slotLabel(hour)}
    </p>
  );

  return (
    <dialog
      ref={dialog}
      aria-labelledby="booking-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}
      className={`${showCal ? "w-[min(72rem,96vw)]" : "w-[min(42rem,94vw)]"} fixed inset-0 m-auto max-h-[94dvh] max-w-none overscroll-contain rounded-3xl border border-white/15 !bg-[#202734] !text-white shadow-2xl backdrop:bg-[#020912]/75 backdrop:backdrop-blur-sm [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-offset-2 [&_button:focus-visible]:outline-white`}
    >
      <div className="bg-[#202734] p-4 text-white sm:p-7">
        <header className="flex items-start justify-between gap-2">
          <div>
            <h2 id="booking-title" className="flex items-center gap-2 text-2xl font-bold">
              <svg aria-hidden="true" viewBox="0 0 32 32" className="size-7 fill-[#b9ef66]">
                <circle cx="16" cy="16" r="15" />
                <path fill="#202734" d="M16 9l7 5-3 8h-8l-3-8ZM11 2h10l-5 4ZM2 11l4-1-1 8-4 1Zm28 0-4-1 1 8 4 1ZM6 27l3-4 6 5-2 3Zm20 0-3-4-6 5 2 3Z" />
              </svg>
              Rezervimi
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              {field.name} · {field.city} · {field.price} MKD/orë
            </p>
          </div>
          <button type="button" aria-label="Mbyll" onClick={() => dialog.current?.close()}
            className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full bg-white/5 text-slate-300 hover:bg-white/15">
            <X size={19} />
          </button>
        </header>

        {field.calLink ? (
          <p className="my-4 text-sm text-slate-300">
            Çdo ditë, {openingHours} · Orari lokal i Shkupit. Disponueshmëria konfirmohet në Cal.com.
          </p>
        ) : (
          <Progress step={step} />
        )}
        <span className="sr-only" role="status">{showCal ? "Cal.com" : steps[step]}</span>

        {field.calLink && (
          <div className="space-y-4">
            {summary}
            <CalBookingPanel
              fieldId={field.id}
              calLink={field.calLink}
              evening={date}
              hour={hour}
              onBack={() => dialog.current?.close()}
            />
          </div>
        )}

        {!field.calLink && (step === 1 || step === 2) && (
          <form onSubmit={submit} className="space-y-5">
            {summary}
            {step === 1 ? (
              <>
                <label className="block text-sm font-semibold">
                  Emri dhe mbiemri
                  <input required pattern=".*\S.*" maxLength={80} autoComplete="name"
                    value={name} onChange={(e) => setName(e.target.value)} className={input} />
                </label>
                <label className="block text-sm font-semibold">
                  Numri i telefonit
                  <input required type="tel" autoComplete="tel" pattern="[+]?[0-9]( *[0-9]){6,14}" maxLength={24}
                    value={phone} onChange={(e) => setPhone(e.target.value)} className={input} />
                </label>
                <p className="text-sm text-slate-300">Për këtë provë mund të përdorësh të dhëna shembull. Emri dhe telefoni nuk ruhen.</p>
              </>
            ) : (
              <div className="space-y-4 rounded-2xl border border-white/15 bg-[#36415A] p-5">
                <h3 className="flex items-center gap-3 font-bold"><Banknote className="text-[#b9ef66]" /> Pagesë në fushë</h3>
                <p className="break-words text-slate-300">{name.trim()} · {phone}</p>
                <div className="flex justify-between border-t border-white/15 pt-4 font-bold">
                  <span>Gjithsej për 1 orë</span><span>{field.price} MKD</span>
                </div>
                <p className="text-sm text-slate-300">Rezervim . Orari ruhet vetëm në këtë shfletues. Nuk kryhet pagesë reale.</p>
              </div>
            )}
            <div className="flex items-center justify-between gap-2">
              <button type="button" onClick={() => { setError(""); if (step === 1) dialog.current?.close(); else setStep(step - 1); }}
                className="flex cursor-pointer items-center gap-2 py-3 text-sm font-bold hover:text-[#b9ef66]">
                <ArrowLeft size={17} /> Kthehu
              </button>
              <button type="submit" className={primary}>
                {step === 1 ? "Vazhdo" : "Konfirmo"} <ArrowRight size={18} />
              </button>
            </div>
          </form>
        )}

        {step === 3 && (
          <div className="flex flex-col items-center gap-4 py-4 text-center">
            <CircleCheck size={52} className="text-[#b9ef66]" />
            <h3 className="text-xl font-bold">Rezervimi  u ruajt</h3>
            {summary}
            <p className="text-sm text-slate-300">Orari u shënua vetëm në këtë shfletues. Fusha nuk ka marrë rezervim real.</p>
            <button type="button" className={primary} onClick={() => dialog.current?.close()}>Përfundo</button>
          </div>
        )}
        {error && <p role="alert" className="mt-3 text-sm text-amber-200">{error}</p>}
      </div>
    </dialog>
  );
}