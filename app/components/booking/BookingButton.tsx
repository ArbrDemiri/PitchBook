import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Field } from "@/lib/data/fields";

export default function BookingButton({ field }: { field: Field }) {
  return (
    <Link
      href={`/fushat/${field.id}`}
      aria-label={`Rezervo ${field.name}`}
      className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#b9ef66] after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-inset"
    >
      Rezervo <ArrowRight size={17} />
    </Link>
  );
}
