"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { Field } from "@/lib/data/fields";
import BookingDialog from "./BookingDialog";
import CalBookingDialog from "./CalBookingDialog";

export default function BookingButton({ field }: { field: Field }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-label={`Rezervo ${field.name}`}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="mt-4 flex cursor-pointer items-center gap-2 text-sm font-bold text-[#b9ef66] after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-inset"
      >
        Rezervo <ArrowRight size={17} />
      </button>
      {open && (field.calLink ? (
        <CalBookingDialog field={field} calLink={field.calLink} onClose={() => setOpen(false)} />
      ) : (
        <BookingDialog field={field} onClose={() => setOpen(false)} />
      ))}
    </>
  );
}
