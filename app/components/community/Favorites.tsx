"use client";

import { Heart } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { Account, configured, useCommunity, useMutation } from "./Community";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("favoriteschange", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("favoriteschange", callback);
  };
}

function guestFavorites() {
  try {
    return [1, 2, 3, 4].filter(id => localStorage.getItem("pitchbook:favorite:" + id) === "1").join(",");
  } catch {
    return "";
  }
}

export function useFavorites() {
  const { email, favorites } = useCommunity();
  const local = useSyncExternalStore(subscribe, guestFavorites, () => "");
  return email ? favorites : local ? local.split(",").map(Number) : [];
}

export function FavoriteButton({ fieldId, card = false }: { fieldId: number; card?: boolean }) {
  const saved = useFavorites().includes(fieldId);
  const { email, loading, failed } = useCommunity();
  const { run, pending, error } = useMutation();
  const [localError, setLocalError] = useState(false);
  function toggle() {
    if (email) return run("favorite", { p_field: fieldId, p_saved: !saved });
    try {
      const key = "pitchbook:favorite:" + fieldId;
      if (saved) localStorage.removeItem(key);
      else localStorage.setItem(key, "1");
      window.dispatchEvent(new Event("favoriteschange"));
      setLocalError(false);
    } catch {
      setLocalError(true);
    }
  }
  return (
    <>
      <button type="button" onClick={toggle} aria-label="Ruaj te të preferuarat" aria-pressed={saved}
        title={!email ? "Ruaj në këtë shfletues" : "Ruaj në llogari"}
        disabled={pending || loading || (!!email && failed)}
        className={"absolute z-10 grid size-10 cursor-pointer place-items-center rounded-2xl border border-white/20 bg-[#070518]/90 text-white hover:text-[#6ffbd3] aria-pressed:text-[#6ffbd3] disabled:opacity-60 " + (card ? "bottom-4 left-4" : "top-4 right-4")}>
        <Heart size={22} fill={saved ? "currentColor" : "none"} />
      </button>
      {(localError || error) && <p role="alert" className="absolute inset-x-4 top-1/2 rounded-lg bg-black/90 p-2 text-sm text-white">{error || "Lejo ruajtjen në shfletues për të ruajtur fushën."}</p>}
    </>
  );
}

export function PlayerAccount() {
  const { email } = useCommunity();
  if (!configured) return null;
  return (
    <details className="mb-6 max-w-lg rounded-xl border border-white/15 bg-[#141629]/70 p-4 text-sm text-white">
      <summary className="cursor-pointer font-bold">{email ? "Llogaria ime" : "Hyr për t’i ruajtur fushat në llogari"}</summary>
      {!email && <p className="my-2 text-slate-300">Si vizitor, të preferuarat ruhen vetëm në këtë shfletues.</p>}
      <div className="mt-3"><Account /></div>
    </details>
  );
}
