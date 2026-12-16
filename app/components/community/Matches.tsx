"use client";

import { venueLabel } from "../booking/schedule";
import { Users } from "lucide-react";
import { useState } from "react";
import { Account, actionStyle, configured, inputStyle, type Match, useCommunity, useMutation } from "./Community";

function NewMatch() {
  const { slots } = useCommunity();
  const [opponent, setOpponent] = useState(false);
  const { run, pending, error } = useMutation();
  if (!slots.length) return (
    <p className="text-sm leading-6 text-slate-300">Për të hapur një kërkesë të re, duhet një termin i ardhshëm i konfirmuar në këtë fushë me emailin e llogarisë tënde.</p>
  );
  return (
    <form className="space-y-3" onSubmit={async event => {
      event.preventDefault();
      const form = event.currentTarget;
      const data = new FormData(form);
      const ok = await run("post_match", {
        p_uid: data.get("uid"), p_kind: opponent ? "opponent" : "players",
        p_places: opponent ? 1 : Number(data.get("places")), p_message: data.get("message"),
      });
      if (ok) {
        form.reset();
        setOpponent(false);
      }
    }}>
      <label className="block text-sm font-semibold">Zgjidh rezervimin tënd
        <select name="uid" required className={inputStyle + " mt-2"}>
          {slots.map(slot => <option value={slot.uid} key={slot.uid}>{venueLabel(new Date(slot.start))}</option>)}
        </select>
      </label>
      <div className="flex gap-2">
        <select aria-label="Kë kërkon?" className={inputStyle} value={opponent ? "opponent" : "players"} onChange={e => setOpponent(e.target.value === "opponent")}>
          <option value="players">Kërkoj lojtarë</option>
          <option value="opponent">Kërkoj ekip kundërshtar</option>
        </select>
        {!opponent && <input type="number" name="places" min="1" max="22" required defaultValue="2" aria-label="Sa lojtarë kërkon?" className={inputStyle + " max-w-20"} />}
      </div>
      <textarea className={inputStyle} name="message" maxLength={300} aria-label="Mesazhi publik" placeholder="Mesazhi publik, p.sh. Luajmë 5 me 5" rows={2} />
      <button className={actionStyle} disabled={pending}>Publiko kërkesën</button>
      {error && <p role="alert" className="text-amber-200">{error}</p>}
    </form>
  );
}

function MatchCard({ match }: { match: Match }) {
  const { email } = useCommunity();
  const { pending, run, error } = useMutation();
  const opponent = match.kind === "opponent";
  const full = match.taken >= match.places;
  const action = match.mine ? "close" : match.joined ? "leave" : "join";
  return (
    <article className="space-y-2 rounded-xl border border-white/10 bg-white/5 p-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <strong className="text-base">{opponent ? "Ekip kundërshtar" : "Lojtarë"} {match.mine && "· Kërkesa ime"}</strong>
        <span className="text-(--mint)">{full ? "U plotësua" : opponent ? "Kërkohet 1 ekip" :
          "Vende të lira · " + (match.places - match.taken) + " nga " + match.places}</span>
      </div>
      <time dateTime={match.start} className="block text-slate-300">{venueLabel(new Date(match.start))}</time>
      {match.message && <p className="wrap-anywhere whitespace-pre-line">{match.message}</p>}
      {!!match.names?.length && <p className="wrap-anywhere text-(--mint)">U bashkuan — {match.names.join(", ")}</p>}
      {match.joined && <p className="text-(--mint)">Je pjesë e kësaj ndeshjeje.</p>}
      {email && (action !== "join" || !full) && (
        <form className="flex flex-wrap gap-2 pt-2" onSubmit={event => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          void run("participate", { p_match: match.id, p_action: action, p_name: data.get("name") ?? "" });
        }}>
          {action === "join" && <input required name="name" maxLength={40} pattern=".*\S.*" aria-label="Emri për organizatorin" placeholder={opponent ? "Emri i ekipit për organizatorin" : "Emri yt për organizatorin"} className={inputStyle + " flex-1 basis-48"} />}
          <button disabled={pending} className={action === "join" ? actionStyle : "text-sm text-rose-200 underline"}>
            {action === "close" ? "Mbyll kërkesën" : action === "leave" ? "Largohu nga ndeshja" : "Bashkohu"}
          </button>
        </form>
      )}
      {error && <p className="text-amber-200" role="alert">{error}</p>}
    </article>
  );
}

export default function Matches({ name }: { name: string }) {
  const { email, matches, loading, failed, reload } = useCommunity();
  if (!configured) return null;
  return (
    <section id="lojtaret" className="mt-5 rounded-2xl border border-[#403960] bg-linear-to-br from-[#191533] to-[#090818] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-3 text-xl font-bold"><Users className="shrink-0 text-(--mint)" /> Kërko lojtarë ose kundërshtar</h2>
        <button className="text-sm text-(--mint) underline" onClick={reload}>Rifresko</button>
      </div>
      <p className="mt-1 mb-5 text-sm text-slate-300">{name} · Ora lokale e Shkupit</p>
      {loading ? <p role="status">Po ngarkohen ndeshjet…</p> : failed ? <p>Ndeshjet nuk u ngarkuan.</p> : (
        <div className="grid items-start gap-5 md:grid-cols-[1.4fr_1fr]">
          <div className="max-h-[30rem] space-y-3 overflow-y-auto">
            {matches.map(match => <MatchCard key={match.id + email} match={match} />)}
            {!matches.length && <p className="rounded-xl border border-dashed border-white/20 p-5 text-center text-sm text-slate-300">Nuk ka kërkesa të hapura për këtë fushë.</p>}
          </div>
          {email ? <NewMatch key={email} /> : (
            <div className="space-y-3">
              <p className="text-sm leading-6 text-slate-300">Hyr për t’u bashkuar. Për të publikuar kërkesën tënde, përdor emailin e rezervimit në Cal.com.</p>
              <Account />
            </div>
          )}
        </div>
      )}
    </section>
  );
}
