import type { ReactNode } from "react";
import type { CartQuote } from "../../api/services/marketplace";

const naira = (n: number) => "₦" + n.toLocaleString("en-NG");

/** The delivery part of an order summary: one line, or one per store. */
export default function DeliveryLines({ quote, waiting }: { quote: CartQuote | null; waiting: ReactNode }) {
  const row = (label: string, value: ReactNode, key: string, note?: string) => (
    <div key={key}>
      <div className="flex items-center justify-between gap-3 text-text-secondary">
        <dt className="min-w-0 break-words">{label}</dt>
        <dd className="shrink-0 font-semibold text-primary-dark">{value}</dd>
      </div>
      {note && <p className="text-xs text-primary">{note}</p>}
    </div>
  );
  if (!quote) return row("Delivery", waiting, "waiting");
  return (
    <>
      {quote.stores.map((s) =>
        row(
          quote.stores.length > 1 ? `Delivery by ${s.storeName}` : "Delivery",
          s.deliveryFee ? naira(s.deliveryFee) : "Free",
          s.storeSlug,
          s.deliveryFee && s.freeDeliveryFrom
            ? `Free when you spend ${naira(s.freeDeliveryFrom)} at this store`
            : undefined,
        ),
      )}
    </>
  );
}
