import "@fontsource-variable/dm-sans";
import Link from "next/link";
import { notFound } from "next/navigation";
import { House, MapPin, Star } from "lucide-react";
import { fields } from "@/lib/data/fields";
import BookingPanel from "@/app/components/booking/BookingPanel";
import DesktopNavbar from "../../components/layout/DesktopNavbar"; // përshtat rrugën e dosjes nëse është ndryshe
import Gallery from "./Gallery";
import FieldInfo from "./FieldInfo";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return fields.map((field) => ({ id: String(field.id) }));
}

async function getField(params: Props["params"]) {
  const { id } = await params;
  const field = fields.find((item) => String(item.id) === id);
  if (!field) notFound();
  return field;
}

export async function generateMetadata({ params }: Props) {
  const field = await getField(params);
  return { title: field.name + " · " + field.city + " | PitchBook" };
}

export default async function FieldPage({ params }: Props) {
  const field = await getField(params);

  return (
    <div
      className="min-h-dvh bg-gradient-to-r from-[#202734] via-[#293D40] to-[#295540] text-white [--mint:#b9ef66] [&_button:enabled]:cursor-pointer [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2 [&_:focus-visible]:outline-(--mint)"
      style={{ fontFamily: '"DM Sans Variable", Arial, sans-serif' }}
    >
      <DesktopNavbar />
      <div className="mx-auto w-[92%] max-w-6xl pb-8 lg:w-[90%]">
        <nav aria-label="Vendndodhja" className="flex h-12 items-center gap-3 text-sm text-slate-300">
          <Link href="/" aria-label="Kryefaqja"><House size={18} /></Link>
          <span aria-hidden>/</span>
          <Link href="/fushat" className="hover:text-(--mint)">Fushat</Link>
          <span aria-hidden>/</span>
          <span aria-current="page" className="truncate">{field.name}</span>
        </nav>
        <div key={field.id} className="grid items-start gap-x-6 gap-y-5 lg:grid-cols-[2fr_1fr] lg:grid-rows-[auto_1fr]">
          <Gallery field={field} />
          <aside className="grid gap-4 sm:gap-[18px] lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <section className="[14px] border border-white/15 bg-[#36415A] px-6 py-[14px] sm:px-7">
              <h1 className="text-[28px] leading-tight font-extrabold tracking-tight">{field.name}</h1>
              <p className="mt-1 flex items-center gap-1.5 text-[15px]">
                <MapPin size={18} fill="white" className="text-[#36415A]" /> {field.city}, Maqedonia e Veriut
              </p>
              <a href="#vleresimet" className="mt-2 flex items-center gap-2 text-sm hover:underline">
                <span className="flex gap-0.5 text-(--mint)" aria-hidden>
                  {[1, 2, 3, 4, 5].map((i) => <Star key={i} size={18} />)}
                </span>
                Pa vlerësime
              </a>
            </section>
            <BookingPanel field={field} />
          </aside>
          <FieldInfo field={field} />
        </div>
      </div>
    </div>
  );
}