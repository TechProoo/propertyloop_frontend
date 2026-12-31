import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import shortletBookingsService from "../../api/services/shortletBookings";
import type { ShortletBooking } from "../../api/types";
import {
  count,
  dayFromNow,
  naira,
  serverMessage,
  STAY_STATUS,
  stayLabel,
} from "../../lib/stay";
import { toast } from "../../lib/toast";

/** Shortlets this buyer has asked to stay in. Renders nothing if there are none. */
export default function MyStays() {
  const [items, setItems] = useState<ShortletBooking[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    shortletBookingsService
      .list({ limit: 50 })
      .then((res) => active && setItems(res.items))
      .catch(() => active && toast.error("Couldn't load your stays"));
    return () => {
      active = false;
    };
  }, []);

  if (items.length === 0) return null;

  const cancel = async (b: ShortletBooking) => {
    if (!window.confirm("Cancel this stay? The host will be told.")) return;
    setBusyId(b.id);
    try {
      const updated = await shortletBookingsService.cancel(b.id);
      setItems((all) =>
        all.map((x) => (x.id === b.id ? { ...x, ...updated } : x)),
      );
    } catch (err) {
      toast.error(serverMessage(err, "Couldn't cancel. Try again"));
    } finally {
      setBusyId(null);
    }
  };

  const today = dayFromNow();
  return (
    <div className="bg-tile rounded-[24px] overflow-hidden">
      <h3 className="px-5 pt-5 font-heading font-bold text-ink text-base">
        Shortlet stays
      </h3>
      <div className="divide-y divide-line">
        {items.map((b) => {
          const past = b.checkOut.slice(0, 10) <= today;
          const canCancel =
            !past && (b.status === "PENDING" || b.status === "CONFIRMED");
          return (
            <div
              key={b.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center gap-4"
            >
              {b.listing?.coverImage && (
                <Link
                  to={`/property/${b.listingId}`}
                  className="block w-full sm:w-28 h-28 rounded-xl overflow-hidden shrink-0"
                >
                  <img
                    src={b.listing.coverImage}
                    alt={b.listing.title ?? "Shortlet"}
                    className="w-full h-full object-cover"
                  />
                </Link>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-heading font-bold text-ink text-sm">
                  {stayLabel(b)}
                </p>
                <Link
                  to={`/property/${b.listingId}`}
                  className="mt-0.5 block text-sm text-ink hover:text-primary transition-colors"
                >
                  {b.listing?.title ?? "Shortlet"}
                </Link>
                <p className="text-ink-2 text-xs mt-1">
                  {count(b.nights, "night")} · {count(b.guests, "guest")} ·{" "}
                  {naira(b.total)}
                </p>
                <p
                  className={`text-xs font-medium mt-1.5 ${
                    b.status === "CONFIRMED"
                      ? "text-primary"
                      : b.status === "PENDING"
                        ? "text-amber-700"
                        : "text-ink-2"
                  }`}
                >
                  {past && b.status === "PENDING"
                    ? "The host didn't answer in time"
                    : STAY_STATUS[b.status]}
                </p>
              </div>
              {canCancel && (
                <button
                  disabled={busyId === b.id}
                  onClick={() => cancel(b)}
                  className="self-start sm:self-center h-9 px-4 rounded-full bg-white border border-red-200 text-red-600 text-xs font-medium hover:bg-red-50 transition-colors disabled:opacity-50"
                >
                  {busyId === b.id ? "Cancelling…" : "Cancel"}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
