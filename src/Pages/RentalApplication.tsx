import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import {
  Actions,
  BookingShell,
  CARD,
  FIELD,
  Heading,
  HomeSummary,
  LABEL,
  Problem,
  SentTick,
} from "../components/booking/ui";
import listingsService from "../api/services/listings";
import rentalApplicationsService from "../api/services/rentalApplications";
import { useAuth } from "../context/AuthContext";
import { dayFromNow, fullDay, serverMessage } from "../lib/stay";
import type { Listing } from "../api/types";

const LEASES = ["1 year", "2 years", "3 years"];
const BACK = { to: "/rent", label: "Rent" };

const RentalApplication = () => {
  const [searchParams] = useSearchParams();
  const listingId = searchParams.get("listingId");
  const { user } = useAuth();

  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(!!listingId);
  const [moveIn, setMoveIn] = useState(() => dayFromNow(30));
  const [lease, setLease] = useState(LEASES[0]);
  // Unset until typed in, so the profile can fill them once it has loaded.
  const [typed, setTyped] = useState<{
    name?: string;
    phone?: string;
    email?: string;
  }>({});
  const name = typed.name ?? user?.name ?? "";
  const phone = typed.phone ?? user?.phone ?? "";
  const email = typed.email ?? user?.email ?? "";
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!listingId) return;
    let active = true;
    listingsService
      .getById(listingId)
      .then((l) => active && setListing(l))
      .catch(() => {})
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [listingId]);

  useEffect(() => {
    if (sent) window.scrollTo({ top: 0 });
  }, [sent]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f5f0eb] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!listing || listing.type !== "RENT" || listing.status !== "ACTIVE") {
    return (
      <BookingShell back={BACK} here="Apply to rent">
        <div
          className={`${CARD} max-w-lg mx-auto mb-20 p-8 sm:p-10 text-center`}
        >
          <h1 className="font-heading font-bold text-primary-dark text-xl">
            {listing ? "Not taking applications" : "Pick a home first"}
          </h1>
          <p className="text-text-secondary text-sm mt-2">
            {listing
              ? "This home isn't open for rental applications right now."
              : "Choose the home you want to rent, then apply from its page."}
          </p>
          <Link
            to="/rent"
            className="mt-6 h-11 px-6 rounded-full bg-primary text-white text-sm font-medium hover:bg-primary-dark transition-colors inline-flex items-center gap-2"
          >
            Browse homes to rent <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </BookingShell>
    );
  }

  const type = (field: keyof typeof typed) => (value: string) => {
    setTyped({ ...typed, [field]: value });
    setError("");
  };

  const send = async () => {
    if (!moveIn || moveIn < dayFromNow())
      return setError("Pick a move-in day that hasn't passed.");
    if (!name.trim()) return setError("Add your name.");
    if (phone.replace(/\D/g, "").length < 7)
      return setError("Add a phone number the agent can reach you on.");
    if (!/^\S+@\S+\.\S+$/.test(email.trim()))
      return setError("Add an email so we can send you the agent's answer.");
    setSending(true);
    setError("");
    try {
      await rentalApplicationsService.create({
        listingId: listing.id,
        applicantName: name.trim(),
        applicantPhone: phone.trim(),
        applicantEmail: email.trim(),
        leaseDuration: lease,
        startDate: moveIn,
      });
      setSent(true);
    } catch (err) {
      setError(
        serverMessage(
          err,
          "Your application wasn't sent. Check your connection and try again.",
        ),
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <BookingShell back={BACK} here="Apply to rent">
      <div className="flex flex-col lg:flex-row gap-8 mb-20">
        <div className={`${CARD} flex-1 min-w-0 self-start p-6 sm:p-8`}>
          {sent ? (
            <div className="text-center py-3">
              <SentTick />
              <h2 className="font-heading font-bold text-primary-dark text-xl">
                Application sent
              </h2>
              <p className="text-text-secondary text-sm mt-2 max-w-sm mx-auto">
                The agent has your application to move in on {fullDay(moveIn)}.
                We'll email {email} with their answer. Don't pay anyone before
                you've seen the home.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-6">
                {user?.role === "BUYER" && (
                  <Link
                    to="/dashboard?tab=viewings"
                    className="h-11 px-6 rounded-full bg-primary text-white text-sm font-medium hover:bg-primary-dark transition-colors inline-flex items-center gap-2"
                  >
                    See your applications <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
                <Link
                  to="/rent"
                  className="h-11 px-6 rounded-full border border-border-light bg-white/80 text-primary-dark text-sm font-medium hover:bg-primary hover:text-white hover:border-primary transition-all inline-flex items-center"
                >
                  Browse more homes
                </Link>
              </div>
            </div>
          ) : (
            <>
              <Heading>Apply to rent</Heading>
              <fieldset>
                <legend className={LABEL}>How long for?</legend>
                <div className="flex flex-wrap gap-2">
                  {LEASES.map((l) => (
                    <button
                      key={l}
                      type="button"
                      aria-pressed={lease === l}
                      onClick={() => setLease(l)}
                      className={`h-11 px-5 rounded-full text-sm font-medium transition-colors ${
                        lease === l
                          ? "bg-primary-dark text-white"
                          : "bg-bg-accent text-primary-dark hover:bg-border-light"
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </fieldset>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
                <label>
                  <span className={LABEL}>Move-in day</span>
                  <input
                    type="date"
                    value={moveIn}
                    min={dayFromNow()}
                    onChange={(e) => {
                      setMoveIn(e.target.value);
                      setError("");
                    }}
                    className={FIELD}
                  />
                </label>
                <label>
                  <span className={LABEL}>Your name</span>
                  <input
                    type="text"
                    autoComplete="name"
                    maxLength={120}
                    value={name}
                    onChange={(e) => type("name")(e.target.value)}
                    placeholder="Full name"
                    className={FIELD}
                  />
                </label>
                <label>
                  <span className={LABEL}>Phone number</span>
                  <input
                    type="tel"
                    autoComplete="tel"
                    maxLength={40}
                    value={phone}
                    onChange={(e) => type("phone")(e.target.value)}
                    placeholder="+234 801 234 5678"
                    className={FIELD}
                  />
                </label>
                <label>
                  <span className={LABEL}>Email</span>
                  <input
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => type("email")(e.target.value)}
                    placeholder="you@example.com"
                    className={FIELD}
                  />
                </label>
              </div>
              <p className="mt-5 text-xs text-text-secondary leading-relaxed">
                You won't be charged here. If the agent accepts, you agree the
                lease and any agency, legal or caution fees with them directly.
              </p>
              {error && <Problem>{error}</Problem>}
              <Actions
                label={sending ? "Sending…" : "Send application"}
                busy={sending}
                onNext={send}
              />
            </>
          )}
        </div>
        <HomeSummary listing={listing} per={rentPeriod(listing.period)} />
      </div>
    </BookingShell>
  );
};

/** Listings say "/yr", "/year" or nothing. */
const rentPeriod = (period?: string | null) =>
  /mo/i.test(period ?? "") ? "a month" : "a year";

export default RentalApplication;
