import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import rentalApplicationsService from "../../api/services/rentalApplications";
import type { RentalApplication } from "../../api/types";
import { fullDay, serverMessage } from "../../lib/stay";
import { toast } from "../../lib/toast";

const STATUS: Partial<
  Record<RentalApplication["status"], { label: string; tone: string }>
> = {
  PENDING: { label: "Waiting for the agent", tone: "text-amber-700" },
  ACTIVE: {
    label: "Accepted. Agree the lease and payment with the agent",
    tone: "text-primary",
  },
};
const CLOSED = { label: "Not going ahead", tone: "text-text-secondary" };

/** Homes this buyer has applied to rent. Renders nothing if there are none. */
export default function MyApplications() {
  const [items, setItems] = useState<RentalApplication[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    rentalApplicationsService
      .list({ limit: 50 })
      .then((res) => active && setItems(res.items))
      .catch(() => active && toast.error("Couldn't load your applications"));
    return () => {
      active = false;
    };
  }, []);

  if (items.length === 0) return null;

  const withdraw = async (a: RentalApplication) => {
    if (!window.confirm("Withdraw this application? The agent will be told."))
      return;
    setBusyId(a.id);
    try {
      const { status } = await rentalApplicationsService.cancel(a.id);
      setItems((all) => all.map((x) => (x.id === a.id ? { ...x, status } : x)));
    } catch (err) {
      toast.error(serverMessage(err, "Couldn't withdraw. Try again"));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="bg-white/70 backdrop-blur-md border border-white/40 rounded-[20px] shadow-[0_4px_16px_rgba(0,0,0,0.06)] overflow-hidden">
      <h3 className="px-5 pt-5 font-heading font-bold text-primary-dark text-base">
        Rental applications
      </h3>
      <div className="divide-y divide-border-light">
        {items.map((a) => {
          const status = STATUS[a.status] ?? CLOSED;
          return (
            <div
              key={a.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center gap-4"
            >
              {a.listing?.coverImage && (
                <Link
                  to={`/property/${a.listingId}`}
                  className="block w-full sm:w-28 h-28 rounded-xl overflow-hidden shrink-0"
                >
                  <img
                    src={a.listing.coverImage}
                    alt={a.listing.title ?? "Home"}
                    className="w-full h-full object-cover"
                  />
                </Link>
              )}
              <div className="flex-1 min-w-0">
                <Link
                  to={`/property/${a.listingId}`}
                  className="font-heading font-bold text-primary-dark text-sm hover:text-primary transition-colors"
                >
                  {a.listing?.title ?? "Home to rent"}
                </Link>
                <p className="text-text-secondary text-xs mt-1">
                  {a.leaseDuration}, moving in {fullDay(a.startDate)}
                </p>
                <p className={`text-xs font-medium mt-1.5 ${status.tone}`}>
                  {status.label}
                </p>
              </div>
              {status !== CLOSED && (
                <button
                  disabled={busyId === a.id}
                  onClick={() => withdraw(a)}
                  className="self-start sm:self-center h-9 px-4 rounded-full bg-white/80 border border-red-200 text-red-600 text-xs font-medium hover:bg-red-50 transition-colors disabled:opacity-50"
                >
                  {busyId === a.id ? "Withdrawing…" : "Withdraw"}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
