import { useEffect, useState } from "react";
import shortletBookingsService from "../../api/services/shortletBookings";
import type { ShortletBooking } from "../../api/types";
import {
  clashWith,
  count,
  dayFromNow,
  naira,
  serverMessage,
  stayLabel,
} from "../../lib/stay";
import { formatTel } from "../../lib/phone";
import { toast } from "../../lib/toast";
import { C, Card, StatusPill } from "./ui";

/**
 * Guests asking to stay in this agent's shortlets. Renders nothing for agents
 * who have none, which is most of them.
 */
export default function StayRequests() {
  const [items, setItems] = useState<ShortletBooking[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    shortletBookingsService
      .listForHost({ limit: 100 })
      .then((res) => active && setItems(res.items))
      .catch(() => active && toast.error("Couldn't load stay requests"));
    return () => {
      active = false;
    };
  }, []);

  const today = dayFromNow();
  const open = items
    .filter(
      (b) =>
        ["PENDING", "CONFIRMED", "CHECKED_IN"].includes(b.status) &&
        b.checkOut.slice(0, 10) > today,
    )
    // Requests waiting on the host first, then by arrival.
    .sort(
      (a, b) =>
        Number(b.status === "PENDING") - Number(a.status === "PENDING") ||
        a.checkIn.localeCompare(b.checkIn),
    );
  if (open.length === 0) return null;

  const answer = async (b: ShortletBooking, accept: boolean) => {
    const rivals = accept
      ? items.filter(
          (x) =>
            x.id !== b.id &&
            x.listingId === b.listingId &&
            x.status === "PENDING" &&
            clashWith(b.checkIn, b.checkOut, [x]),
        ).length
      : 0;
    const question = accept
      ? rivals &&
        `Accept ${b.guestName}'s stay? ${count(rivals, "other request")} for the same nights will be declined.`
      : b.status === "PENDING"
        ? `Decline ${b.guestName}'s stay?`
        : `Cancel ${b.guestName}'s confirmed stay? They'll be told.`;
    if (question && !window.confirm(question)) return;

    setBusyId(b.id);
    try {
      await (accept
        ? shortletBookingsService.accept(b.id)
        : shortletBookingsService.decline(b.id));
      toast.success(
        accept ? "Stay confirmed. The guest has been told" : "The guest has been told",
      );
    } catch (err) {
      toast.error(serverMessage(err, "That didn't go through. Try again"));
    }
    // Accepting one request can close others, and a refusal means the list is
    // out of date, so read it again either way.
    const fresh = await shortletBookingsService
      .listForHost({ limit: 100 })
      .catch(() => null);
    if (fresh) setItems(fresh.items);
    setBusyId(null);
  };

  return (
    <Card>
      <h3 className="m-0 mb-1 text-base font-extrabold" style={{ color: C.ink }}>
        Shortlet stays
      </h3>
      {open.map((b) => {
        const tel = formatTel(b.guestPhone);
        return (
          <div
            key={b.id}
            className="flex flex-wrap items-center gap-x-4 gap-y-3 py-3.5 border-t first:border-t-0"
            style={{ borderColor: C.line2, opacity: busyId === b.id ? 0.5 : 1 }}
          >
            <div className="flex-1 min-w-[220px]">
              <b className="text-sm font-bold block" style={{ color: C.ink }}>
                {stayLabel(b)}
              </b>
              <span className="text-[13px] block mt-0.5" style={{ color: C.ink2 }}>
                {b.guestName},{" "}
                {tel ? (
                  <a href={tel} className="font-semibold" style={{ color: C.primary }}>
                    {b.guestPhone}
                  </a>
                ) : (
                  b.guestPhone
                )}
              </span>
              <span className="text-xs block mt-0.5" style={{ color: C.ink3 }}>
                {b.listing?.title ?? "Listing"} · {count(b.nights, "night")} ·{" "}
                {count(b.guests, "guest")} · {naira(b.total)}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {b.status === "PENDING" ? (
                <button
                  onClick={() => answer(b, true)}
                  disabled={!!busyId}
                  className="px-4 h-9 rounded-full text-[12.5px] font-bold text-white"
                  style={{ background: C.primary }}
                >
                  Accept
                </button>
              ) : (
                <StatusPill
                  status={b.status === "CHECKED_IN" ? "Checked in" : b.status}
                />
              )}
              {b.status !== "CHECKED_IN" && (
                <button
                  onClick={() => answer(b, false)}
                  disabled={!!busyId}
                  className="px-4 h-9 rounded-full text-[12.5px] font-bold"
                  style={{
                    background: C.card,
                    border: `1px solid ${C.line}`,
                    color: b.status === "PENDING" ? C.ink : C.danger,
                  }}
                >
                  {b.status === "PENDING" ? "Decline" : "Cancel"}
                </button>
              )}
            </div>
          </div>
        );
      })}
    </Card>
  );
}
