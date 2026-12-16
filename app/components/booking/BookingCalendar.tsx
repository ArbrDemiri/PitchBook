import { ChevronLeft, ChevronRight } from "lucide-react";
import { dateLabel, monthLabel } from "./schedule";

const weekdays = ["H", "M", "M", "E", "P", "S", "D"];

type BookingCalendarProps = {
  date: Date;
  earliest: Date;
  onSelect: (date: Date) => void;
};

export default function BookingCalendar({ date, earliest, onSelect }: BookingCalendarProps) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const previous = new Date(year, month - 1, 1);
  const arrowClass =
    "grid size-8 cursor-pointer place-items-center rounded-full hover:bg-white/10 disabled:cursor-default disabled:opacity-30";

  return (
    <section className="rounded-2xl border border-white/10 bg-[#17293b] p-3 sm:p-4">
      <h3 className="text-lg font-bold">Zgjidh datën</h3>
      <div className="my-1 flex items-center justify-between sm:my-2">
        <button
          type="button"
          aria-label="Muaji i kaluar"
          className={arrowClass}
          disabled={first <= earliest}
          onClick={() => onSelect(previous < earliest ? earliest : previous)}
        >
          <ChevronLeft size={18} />
        </button>
        <strong aria-live="polite" className="text-sm capitalize">
          {monthLabel(date)}
        </strong>
        <button
          type="button"
          aria-label="Muaji tjetër"
          className={arrowClass}
          onClick={() => onSelect(new Date(year, month + 1, 1))}
        >
          <ChevronRight size={18} />
        </button>
      </div>
      <div className="grid grid-cols-7 justify-items-center text-sm sm:gap-y-1">
        {weekdays.map((label, i) => (
          <span key={i} className="mb-1 text-xs font-bold text-slate-300">{label}</span>
        ))}
        {Array.from({ length: days }, (_, index) => {
          const day = new Date(year, month, index + 1);
          return (
            <button
              key={index}
              type="button"
              style={index === 0 ? { gridColumnStart: offset + 1 } : undefined}
              disabled={day < earliest}
              aria-label={dateLabel(day)}
              aria-pressed={index + 1 === date.getDate()}
              onClick={() => onSelect(day)}
              className="grid h-8 w-full max-w-9 cursor-pointer place-items-center rounded-lg text-sm enabled:hover:bg-white/10 disabled:cursor-default disabled:text-slate-500 aria-pressed:bg-[#b9ef66] aria-pressed:font-bold aria-pressed:text-[#101e29] aria-pressed:enabled:hover:bg-[#cbfa89] sm:h-9"
            >
              {index + 1}
            </button>
          );
        })}
      </div>
    </section>
  );
}
