import { useEffect, useState } from "react";
import rentalApplicationsService from "../../api/services/rentalApplications";
import type { RentalApplication } from "../../api/types";
import { formatTel } from "../../lib/phone";
import { fullDay, serverMessage } from "../../lib/stay";
import { toast } from "../../lib/toast";
import { C, Card } from "./ui";

/**
 * People asking to rent this agent's listings. Renders nothing when nobody is
 * waiting or accepted.
 */
export default function RentalRequests() {
  const [items, setItems] = useState<RentalApplication[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    rentalApplicationsService
      .listReceived({ limit: 100 })
      .then((res) => active && setItems(res.items))
      .catch(() => active && toast.error("Couldn't load rental applications"));
    return () => {
      active = false;
    };
  }, []);

  // The server sends these newest first; the ones still waiting lead.
  const open = [
    ...items.filter((a) => a.status === "PENDING"),
    ...items.filter((a) => a.status === "ACTIVE"),
  ];
  if (open.length === 0) return null;

  const answer = async (a: RentalApplication, accept: boolean) => {
    if (
      !accept &&
      !window.confirm(`Decline ${a.applicantName}'s application? They'll be told.`)
    )
      return;
    setBusyId(a.id);
    try {
      const { status } = await (accept
        ? rentalApplicationsService.accept(a.id)
        : rentalApplicationsService.decline(a.id));
      setItems((all) => all.map((x) => (x.id === a.id ? { ...x, status } : x)));
      toast.success(
        accept
          ? "Accepted. The applicant has been told"
          : "The applicant has been told",
      );
    } catch (err) {
      toast.error(serverMessage(err, "That didn't go through. Try again"));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Card>
      <h3 className="m-0 mb-1 text-base font-extrabold" style={{ color: C.ink }}>
        Rental applications
      </h3>
      {open.map((a) => {
        const tel = formatTel(a.applicantPhone);
        const waiting = a.status === "PENDING";
        return (
          <div
            key={a.id}
            className="flex flex-wrap items-center gap-x-4 gap-y-3 py-3.5 border-t first:border-t-0"
            style={{ borderColor: C.line2, opacity: busyId === a.id ? 0.5 : 1 }}
          >
            <div className="flex-1 min-w-[220px]">
              <b className="text-sm font-bold block" style={{ color: C.ink }}>
                {a.applicantName}
              </b>
              <span className="text-[13px] block mt-0.5" style={{ color: C.ink2 }}>
                {a.leaseDuration}, moving in {fullDay(a.startDate)}
              </span>
              <span className="text-xs block mt-0.5" style={{ color: C.ink3 }}>
                {a.listing?.title ?? "Listing"} ·{" "}
                {tel ? (
                  <a href={tel} className="font-semibold" style={{ color: C.primary }}>
                    {a.applicantPhone}
                  </a>
                ) : (
                  a.applicantPhone
                )}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {waiting ? (
                <button
                  onClick={() => answer(a, true)}
                  disabled={!!busyId}
                  className="px-4 h-9 rounded-full text-[12.5px] font-bold text-white"
                  style={{ background: C.primary }}
                >
                  Accept
                </button>
              ) : (
                <span className="text-[11px] font-bold" style={{ color: C.primary }}>
                  ● Accepted
                </span>
              )}
              <button
                onClick={() => answer(a, false)}
                disabled={!!busyId}
                className="px-4 h-9 rounded-full text-[12.5px] font-bold"
                style={{
                  background: C.card,
                  border: `1px solid ${C.line}`,
                  color: waiting ? C.ink : C.danger,
                }}
              >
                Decline
              </button>
            </div>
          </div>
        );
      })}
    </Card>
  );
}
