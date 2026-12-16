"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const key = (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)?.trim();
export const configured = Boolean(url && key);
let client: SupabaseClient | undefined;

function browserClient() {
  if (!url || !key) throw new Error("Supabase not configured");
  return client ??= createClient(url, key);
}

export type Review = { name: string; comment: string; rating: number; updated_at: string; mine: boolean };
export type Match = {
  id: string; kind: "players" | "opponent"; start: string; places: number; taken: number;
  message: string; mine: boolean; joined: boolean; names: string[] | null;
};
type Community = {
  ratings: Record<number, { count: number; average: number }>;
  reviews: Review[];
  favorites: number[];
  slots: { uid: string; start: string }[];
  matches: Match[];
};

const empty: Community = { ratings: {}, reviews: [], favorites: [], slots: [], matches: [] };
const Context = createContext<(Community & {
  email: string;
  loading: boolean;
  failed: boolean;
  reload: () => Promise<void>;
}) | null>(null);

export function useCommunity() {
  const value = useContext(Context);
  if (!value) throw new Error("CommunityProvider missing");
  return value;
}

export function CommunityProvider({ fieldId = 0, children }: { fieldId?: number; children: ReactNode }) {
  const [data, setData] = useState(empty);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(configured);
  const [failed, setFailed] = useState(false);
  const request = useRef({ version: 0 });

  const reload = useCallback(async () => {
    const current = ++request.current.version;
    try {
      const result = await browserClient().rpc("pitchbook_community", { p_field: fieldId });
      if (result.error || !result.data) throw new Error();
      if (current === request.current.version) {
        setData(result.data);
        setFailed(false);
      }
    } catch {
      if (current === request.current.version) setFailed(true);
    } finally {
      if (current === request.current.version) setLoading(false);
    }
  }, [fieldId]);

  useEffect(() => {
    if (!configured) return;
    const sequence = request.current;
    let timer: number;
    let previous: string | undefined;
    let unsubscribe: (() => void) | undefined;
    try {
      const { data: { subscription } } = browserClient().auth.onAuthStateChange((_, session) => {
        const next = session?.user.id;
        if (previous !== next) {
          previous = next;
          request.current.version++;
          setData(empty);
          setLoading(true);
        }
        setEmail(session?.user.email ?? "");
        // Supabase holds its session lock during this callback.
        window.clearTimeout(timer);
        timer = window.setTimeout(reload, 0);
      });
      unsubscribe = () => subscription.unsubscribe();
    } catch {
      timer = window.setTimeout(reload, 0);
    }
    const refresh = () => { if (!document.hidden) void reload(); };
    const interval = window.setInterval(refresh, 60000);
    window.addEventListener("focus", refresh);
    return () => {
      sequence.version++;
      unsubscribe?.();
      window.clearInterval(interval);
      window.clearTimeout(timer);
      window.removeEventListener("focus", refresh);
    };
  }, [reload]);

  return (
    <Context.Provider value={{ ...data, email, loading, failed, reload }}>
      {failed && (
        <div role="alert" className="bg-[#30253e] p-3 text-center text-sm text-amber-100">
          Të dhënat e lojtarëve nuk u përditësuan. <button className="underline" onClick={reload}>Provo përsëri</button>
        </div>
      )}
      {children}
    </Context.Provider>
  );
}

const messages: Record<string, string> = {
  match_full: "Të gjitha vendet janë zënë.",
  match_closed: "Kjo ndeshje nuk është më e hapur.",
  booking_unavailable: "Rezervimi nuk është më i disponueshëm.",
  verify_email: "Verifiko emailin për të vazhduar.",
  not_allowed: "Nuk ke leje për këtë veprim.",
};

export function useMutation() {
  const { reload } = useCommunity();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function run(action: "review" | "favorite" | "post_match" | "participate", args: Record<string, unknown>) {
    setPending(true);
    setError("");
    try {
      const { error } = await browserClient().rpc("pitchbook_" + action, args);
      if (error) {
        setError(messages[error.message] ?? (error.code === "23505" ? "Ky veprim është kryer më parë." : "Kontrollo të dhënat dhe provo përsëri."));
      }
      await reload();
      return !error;
    } catch {
      setError("Lidhja dështoi. Provo përsëri.");
      return false;
    } finally {
      setPending(false);
    }
  }
  return { pending, error, run };
}

export const inputStyle = "min-w-0 w-full rounded-lg border border-white/20 bg-[#0d0d23] px-3 py-2.5 text-sm text-white placeholder:text-slate-400";
export const actionStyle = "cursor-pointer rounded-lg bg-[#6ffbd3] px-4 py-2.5 text-sm font-bold text-[#080d19] hover:brightness-110 disabled:cursor-default disabled:opacity-50";

export function Account() {
  const { email, loading } = useCommunity();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  if (!configured) return null;
  if (loading) return <p role="status" className="text-sm">Po ngarkohet llogaria…</p>;
  if (email) return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <span className="wrap-anywhere">{email}</span>
      <button className="cursor-pointer underline" onClick={async () => {
        try {
          const { error } = await browserClient().auth.signOut({ scope: "local" });
          if (error) throw error;
          setMessage("");
        } catch {
          setMessage("Dalja dështoi. Provo përsëri.");
        }
      }}>Dil</button>
      {message && <p role="status">{message}</p>}
    </div>
  );

  return (
    <form className="max-w-md space-y-2 text-sm" onSubmit={async (event) => {
      event.preventDefault();
      const email = String(new FormData(event.currentTarget).get("email")).trim();
      setBusy(true);
      try {
        const { error } = await browserClient().auth.signInWithOtp({
          email, options: { emailRedirectTo: location.origin + location.pathname },
        });
        if (error) throw error;
        setMessage("Hap linkun që të dërguam me email për të hyrë.");
      } catch {
        setMessage("Nuk u dërgua linku. Kontrollo emailin dhe provo sërish pas një minute.");
      } finally {
        setBusy(false);
      }
    }}>
      <label className="block font-semibold">Hyr me email
        <input type="email" name="email" autoComplete="email" placeholder="Emaili i rezervimit" required className={inputStyle + " mt-2 font-normal"} />
      </label>
      <button disabled={busy} className={actionStyle}>{busy ? "Po dërgohet…" : "Dërgo linkun e hyrjes"}</button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}
