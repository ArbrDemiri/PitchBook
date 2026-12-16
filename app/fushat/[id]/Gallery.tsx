"use client";

import Image from "next/image";
import { Check, ChevronLeft, ChevronRight, Heart, MapPin } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import type { Field } from "@/lib/data/fields";

const pictures = [
  "/picture/indoor-sunset.webp",
  "/picture/indoor-centre.webp",
  "/picture/outdoor.webp",
  "/picture/indoor-goal.webp",
];

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("favoriteschange", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("favoriteschange", callback);
  };
}

export function isFavorite(id: number) {
  try {
    return localStorage.getItem("pitchbook:favorite:" + id) === "1";
  } catch {
    return false;
  }
}

export default function Gallery({ field }: { field: Field }) {
  const images = [field.image, ...pictures.filter((image) => image !== field.image)].slice(0, 4);
  const [index, setIndex] = useState(0);
  const favorite = useSyncExternalStore(subscribe, () => isFavorite(field.id), () => false);
  const [storageError, setStorageError] = useState(false);

  function toggleFavorite() {
    const key = "pitchbook:favorite:" + field.id;
    try {
      if (favorite) localStorage.removeItem(key);
      else localStorage.setItem(key, "1");
      window.dispatchEvent(new Event("favoriteschange"));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }

  return (
    <section aria-label="Galeria e fushës" className="min-w-0">
      <div className="relative aspect-[1.55] overflow-hidden rounded-2xl border border-[#565169] bg-[#151526] sm:aspect-[2.11]">
        <Image fill src={images[index]} sizes="(min-width: 1024px) 752px, 92vw" loading="eager"
          alt={`Pamje ilustruese e fushës së futbollit ${index + 1}`} className="object-cover object-[50%_69%]" />
        <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/5 via-45% to-transparent" />
        <span className="absolute top-4 left-4 flex items-center gap-1 rounded-full bg-(--mint) px-3 py-1.5 text-xs font-bold text-[#062123] sm:top-6 sm:left-6">
          <Check size={15} strokeWidth={3} /> {field.calLink ? "Rezervim online" : "Rezervim demo"}
        </span>
        <span className="absolute top-[54px] left-4 rounded-md bg-black/60 px-2 py-1 text-[11px] sm:top-[62px] sm:left-6">Foto ilustruese</span>
        <button onClick={toggleFavorite} aria-label="Ruaj te të preferuarat" aria-pressed={favorite}
          className="absolute top-4 right-4 grid size-10 place-items-center rounded-2xl border border-white/20 bg-[#070518]/90 hover:text-(--mint) aria-pressed:text-(--mint)">
          <Heart size={22} fill={favorite ? "currentColor" : "none"} />
        </button>
        <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-2 sm:inset-x-6 sm:bottom-5">
          <div>
            <div className="text-2xl leading-tight font-extrabold tracking-tight text-shadow-md sm:text-[28px]">{field.name}</div>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-medium sm:text-base"><MapPin size={19} /> {field.city}, RMV</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span aria-live="polite" className="mr-1 hidden text-sm font-medium sm:inline">{index + 1} / {images.length}</span>
            {[-1, 1].map((direction) => (
              <button key={direction} aria-label={direction === -1 ? "Fotoja e kaluar" : "Fotoja tjetër"}
                onClick={() => setIndex((index + direction + images.length) % images.length)}
                className="grid size-9 place-items-center rounded-md border border-white/25 bg-[#08061b]/80 hover:bg-[#281558] sm:size-8">
                {direction < 0 ? <ChevronLeft size={21} /> : <ChevronRight size={21} />}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-2.5 grid grid-cols-4 gap-2 sm:mt-3.5 sm:gap-2.5">
        {images.map((image, i) => (
          <button key={image} aria-pressed={index === i} aria-label={`Shfaq foton ${i + 1}`} onClick={() => setIndex(i)}
            className="relative aspect-[1.55] overflow-hidden rounded-xl bg-[#151526] opacity-80 hover:opacity-100 aria-pressed:opacity-100 aria-pressed:after:absolute aria-pressed:after:inset-0 aria-pressed:after:rounded-xl aria-pressed:after:border-[3px] aria-pressed:after:border-(--mint) sm:aspect-[1.84]">
            <Image src={image} alt="" fill sizes="(min-width: 1024px) 181px, 23vw" className="object-cover" />
          </button>
        ))}
      </div>
      {storageError && <p role="alert">Lejo ruajtjen në shfletues për të ruajtur fushën.</p>}
    </section>
  );
}
