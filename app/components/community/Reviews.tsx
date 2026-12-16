"use client";

import { venueLabel } from "../booking/schedule";
import { Star } from "lucide-react";
import { useState } from "react";
import { Account, actionStyle, configured, inputStyle, type Review, useCommunity, useMutation } from "./Community";

const stars = [1, 2, 3, 4, 5];
export function Rating({ fieldId, compact = false }: { fieldId: number; compact?: boolean }) {
  const { ratings, loading, failed } = useCommunity();
  const score = ratings[fieldId];
  return (
    <span className="flex items-center gap-2 text-sm text-white">
      <span className="flex gap-0.5 text-[#6ffbd3]" aria-hidden>
        {(compact ? [1] : stars).map(i => <Star key={i} size={compact ? 16 : 18}
          fill={Math.round(score?.average ?? 0) >= i ? "currentColor" : "none"} />)}
      </span>
      {score ? score.average.toFixed(1) + " / 5 (" + score.count + ")" :
        loading ? "Po ngarkohet…" : failed ? "Vlerësimet s’u ngarkuan" : "Pa vlerësime"}
    </span>
  );
}

function ReviewForm({ fieldId, mine }: { fieldId: number; mine?: Review }) {
  const [rating, setRating] = useState(mine?.rating ?? 0);
  const { pending, run, error } = useMutation();
  const [confirm, setConfirm] = useState(false);
  return (
    <form className="mb-4 space-y-3 rounded-xl bg-white/5 p-3" onSubmit={event => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      void run("review", { p_field: fieldId, p_rating: rating, p_name: form.get("name"), p_comment: form.get("comment") });
    }}>
      <fieldset disabled={pending}>
        <legend className="mb-1 text-sm font-semibold">Sa yje i jep fushës?</legend>
        {stars.map(i => (
          <button key={i} type="button" aria-label={i + (i === 1 ? " yll" : " yje")} aria-pressed={rating === i}
            onClick={() => setRating(i)} className="p-1.5 text-(--mint)">
            <Star size={24} fill={rating >= i ? "currentColor" : "none"} />
          </button>
        ))}
      </fieldset>
      <input className={inputStyle} name="name" aria-label="Emri publik" placeholder="Emri publik" required pattern=".*\S.*" maxLength={40} defaultValue={mine?.name} />
      <textarea className={inputStyle} name="comment" aria-label="Komenti" placeholder="Si ishte përvoja jote? (opsionale)" maxLength={1000} rows={3} defaultValue={mine?.comment} />
      <div className="flex flex-wrap items-center gap-4">
        <button className={actionStyle} disabled={pending || !rating}>{mine ? "Ruaj ndryshimet" : "Publiko vlerësimin"}</button>
        {mine && <button type="button" className="text-sm text-rose-200" disabled={pending} onClick={() => {
          if (confirm) void run("review", { p_field: fieldId, p_rating: null, p_name: "", p_comment: "" });
          else setConfirm(true);
        }}>{confirm ? "Konfirmo fshirjen" : "Fshi vlerësimin"}</button>}
        {confirm && <button type="button" className="text-sm" onClick={() => setConfirm(false)}>Anulo</button>}
      </div>
      {error && <p role="alert" className="text-amber-200">{error}</p>}
    </form>
  );
}

export default function Reviews({ fieldId }: { fieldId: number }) {
  const { reviews, ratings, email, loading, failed } = useCommunity();
  const mine = reviews.find(review => review.mine);
  return (
    <div className="space-y-3 pb-4">
      <h2 className="text-[22px] font-bold">Vlerësimet</h2>
      {configured && !loading && !failed && (email
        ? <ReviewForm key={email + mine?.updated_at} fieldId={fieldId} mine={mine} />
        : <><p className="text-slate-300">Hyr për të lënë një vlerësim me emrin që zgjedh ti.</p><Account /></>)}
      {!reviews.length && !loading && !failed && <p>Ende nuk ka vlerësime për këtë fushë.</p>}
      {(ratings[fieldId]?.count ?? 0) > reviews.length && <p>Shfaqen {reviews.length} vlerësime.</p>}
      <div className="max-h-96 divide-y divide-white/10 overflow-y-auto">
        {reviews.map((review, i) => (
          <article className="py-3 wrap-anywhere" key={review.updated_at + i}>
            <div className="flex flex-wrap items-center gap-2">
              <strong>{review.name}{review.mine && " (ti)"}</strong>
              <span className="flex items-center gap-1 text-(--mint)"><Star size={14} fill="currentColor" /> {review.rating}/5</span>
              <time dateTime={review.updated_at} className="ml-auto text-xs text-slate-400">{venueLabel(new Date(review.updated_at), false)}</time>
            </div>
            {review.comment && <p className="mt-1 whitespace-pre-line leading-6 text-slate-200">{review.comment}</p>}
          </article>
        ))}
      </div>
    </div>
  );
}
