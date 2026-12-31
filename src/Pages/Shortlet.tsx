import { useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays } from "lucide-react";
import HomesPage from "../components/HomesPage";

const PRICES = [
  { value: "", label: "Any price" },
  { value: "0-50000", label: "Under ₦50K a night" },
  { value: "50000-100000", label: "₦50K – ₦100K a night" },
  { value: "100000-250000", label: "₦100K – ₦250K a night" },
  { value: "250000-0", label: "₦250K+ a night" },
];

const today = () => new Date().toLocaleDateString("en-CA");

export default function Shortlet() {
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const field =
    "h-11 min-w-0 rounded-full border border-white/15 bg-white/10 px-4 text-sm font-semibold text-white [color-scheme:dark]";

  return (
    <HomesPage
      type="SHORTLET"
      title="Stay for a *night*, or the week"
      body="Places to stay, priced by the night. Send the host your dates and they’ll reply."
      noun={["place to stay", "places to stay"]}
      prices={PRICES}
      kinds={["Flat / Apartment", "House"]}
      seo={{
        title: "Shortlets in Nigeria",
        description:
          "Find shortlet apartments and houses across Nigeria, priced by the night, and send the host the dates you want on PropertyLoop.",
        path: "/shortlet",
        keywords: "shortlet Nigeria, shortlet apartments Lagos, short stay Lekki, PropertyLoop shortlets",
      }}
      extra={
        <fieldset className="mt-4 flex flex-wrap items-center gap-2 text-sm font-semibold text-white">
          <legend className="sr-only">Your dates</legend>
          <label className="flex items-center gap-2">
            Arrive
            <input
              type="date"
              className={field}
              min={today()}
              value={checkIn}
              onChange={(e) => {
                setCheckIn(e.target.value);
                if (checkOut && checkOut <= e.target.value) setCheckOut("");
              }}
            />
          </label>
          <label className="flex items-center gap-2">
            Leave
            <input
              type="date"
              className={field}
              min={checkIn || today()}
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
            />
          </label>
        </fieldset>
      }
      cardFooter={(home) => {
        const stay = new URLSearchParams({ listingId: home.id });
        if (checkIn) stay.set("checkIn", checkIn);
        if (checkOut) stay.set("checkOut", checkOut);
        return (
          <Link
            to={`/shortlet-booking?${stay}`}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-bold text-white transition-colors hover:bg-primary-press"
          >
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            {checkIn && checkOut ? "Request these dates" : "Request to book"}
          </Link>
        );
      }}
    >
      <aside className="mt-8 flex flex-col items-start justify-between gap-6 rounded-[30px] bg-tile p-7 sm:p-10 md:flex-row md:items-center">
        <div>
          <h2 className="font-display text-3xl tracking-[-0.01em] text-ink">Have a place to let?</h2>
          <p className="mt-2 max-w-xl text-base leading-relaxed text-ink-2">
            List your shortlet, then accept or decline each request yourself.
          </p>
        </div>
        <Link
          to="/onboarding"
          className="inline-flex h-12 shrink-0 items-center rounded-full bg-primary px-6 text-[15px] font-bold text-white transition-colors hover:bg-primary-press"
        >
          List your shortlet
        </Link>
      </aside>
    </HomesPage>
  );
}
