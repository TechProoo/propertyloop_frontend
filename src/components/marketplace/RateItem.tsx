import { useState } from "react";
import { Star } from "lucide-react";
import marketplaceService from "../../api/services/marketplace";

/** Stars and a comment for one delivered product. Shown on the buyer's order page. */
export default function RateItem({ orderNumber, productId, name, given }: { orderNumber: string; productId: string; name: string; given?: number }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(given ?? 0);

  if (saved) {
    return (
      <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-primary">
        You rated this {saved}
        <Star className="h-3.5 w-3.5 text-[#F5A623] fill-[#F5A623]" />
      </p>
    );
  }

  const send = async () => {
    setBusy(true);
    setError("");
    try {
      await marketplaceService.review(orderNumber, { productId, rating, comment: comment.trim() || undefined });
      setSaved(rating);
    } catch (err) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg ?? "That did not save. Please try again.");
      setBusy(false);
    }
  };

  return (
    <div className="mt-2">
      {!rating && <p className="text-xs text-text-secondary">How was it?</p>}
      <div role="radiogroup" aria-label={`Rate ${name}`} className="flex items-center -ml-1.5">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={rating === n}
            aria-label={`${n} ${n === 1 ? "star" : "stars"}`}
            onClick={() => setRating(n)}
            className="p-1 sm:p-1.5"
          >
            <Star className={`h-6 w-6 transition-colors ${n <= rating ? "text-[#F5A623] fill-[#F5A623]" : "text-[#cfd8cb]"}`} />
          </button>
        ))}
      </div>
      {rating > 0 && (
        <div className="mt-1.5 space-y-2">
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={1000}
            rows={2}
            aria-label="Your review"
            placeholder="Tell other buyers about it (optional)"
            className="w-full rounded-xl border border-border-light px-3.5 py-2.5 text-sm text-primary-dark focus:outline-none focus:border-primary"
          />
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={send} disabled={busy} className="h-10 px-5 rounded-full bg-primary-dark text-white text-sm font-bold disabled:opacity-60">
              {busy ? "Sending…" : "Send rating"}
            </button>
            <span className="text-xs text-text-secondary">Shown with your first name.</span>
          </div>
        </div>
      )}
      {error && <p role="alert" className="mt-1.5 text-xs text-red-600">{error}</p>}
    </div>
  );
}
