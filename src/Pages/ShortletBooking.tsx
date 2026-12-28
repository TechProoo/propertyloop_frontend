import { useEffect, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  MapPin,
  Bed,
  Bath,
  Minus,
  Plus,
  Star,
  Loader2,
} from "lucide-react";
import Navbar from "../components/Home/Navbar";
import Footer from "../components/Home/Footer";
import listingsService from "../api/services/listings";
import shortletBookingsService from "../api/services/shortletBookings";
import { useAuth } from "../context/AuthContext";
import { handleBannerError } from "../lib/bannerFallback";
import {
  addDays,
  clashWith,
  count,
  dayFromNow,
  dayLabel,
  MAX_GUESTS,
  MAX_NIGHTS,
  naira,
  nightsBetween,
  serverMessage,
  stayLabel,
  stayPrice,
  type TakenStay,
} from "../lib/stay";
import type { Listing } from "../api/types";

const ease = [0.23, 1, 0.32, 1] as const;

const steps = ["dates", "details", "review"] as const;
type Step = (typeof steps)[number] | "sent";

const stepLabels: Record<(typeof steps)[number], string> = {
  dates: "Dates",
  details: "Your details",
  review: "Review",
};

const CARD =
  "bg-white/70 backdrop-blur-md border border-white/40 rounded-[20px] shadow-[0_4px_16px_rgba(0,0,0,0.06)]";
const FIELD =
  "w-full h-11 px-4 rounded-2xl bg-white/80 border border-border-light text-primary-dark text-sm placeholder:text-text-subtle focus:outline-none focus:border-primary transition-colors";
const LABEL =
  "text-xs font-heading font-semibold text-primary-dark mb-1.5 block";

const PAYMENT_NOTE =
  "You won't be charged here. Once the host accepts, you arrange payment and arrival with them directly.";

/** A day from the address bar, if it is a real one that has not passed. */
const dayParam = (value: string | null) =>
  value && /^\d{4}-\d{2}-\d{2}$/.test(value) && value >= dayFromNow()
    ? value
    : null;

const ShortletBooking = () => {
  const [searchParams] = useSearchParams();
  const listingId = searchParams.get("listingId");
  const { user } = useAuth();

  const [step, setStep] = useState<Step>("dates");
  const [checkIn, setCheckIn] = useState(
    () => dayParam(searchParams.get("checkIn")) ?? dayFromNow(1),
  );
  const [checkOut, setCheckOut] = useState(() => {
    const asked = dayParam(searchParams.get("checkOut"));
    return asked && asked > checkIn ? asked : addDays(checkIn, 2);
  });
  const [guests, setGuests] = useState(2);
  // Unset until typed in, so the profile can fill them once it has loaded.
  const [typed, setTyped] = useState<{
    name?: string;
    phone?: string;
    email?: string;
  }>({});
  const name = typed.name ?? user?.name ?? "";
  const phone = typed.phone ?? user?.phone ?? "";
  const email = typed.email ?? user?.email ?? "";

  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(!!listingId);
  const [taken, setTaken] = useState<TakenStay[]>([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!listingId) return;
    let active = true;
    listingsService
      .getById(listingId)
      .then((l) => active && setListing(l))
      .catch(() => {})
      .finally(() => active && setLoading(false));
    // The server checks again, so the page still works without these.
    shortletBookingsService
      .taken(listingId)
      .then((t) => active && setTaken(t))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [listingId]);

  // The steps differ in height; without this a phone can end up below the card.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f5f0eb] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!listing || listing.type !== "SHORTLET" || listing.status !== "ACTIVE") {
    return (
      <Shell>
        <div className={`${CARD} max-w-lg mx-auto mb-20 p-8 sm:p-10 text-center`}>
          <h1 className="font-heading font-bold text-primary-dark text-xl">
            {listing ? "Not taking bookings" : "Pick a shortlet first"}
          </h1>
          <p className="text-text-secondary text-sm mt-2">
            {listing
              ? "This home isn't open for shortlet bookings right now."
              : "Choose the home you want to stay in, then ask for your dates."}
          </p>
          <Link
            to="/shortlet"
            className="mt-6 h-11 px-6 rounded-full bg-primary text-white text-sm font-medium hover:bg-primary-dark transition-colors inline-flex items-center gap-2"
          >
            Browse shortlets <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </Shell>
    );
  }

  const type = (field: keyof typeof typed) => (value: string) => {
    setTyped({ ...typed, [field]: value });
    setError("");
  };

  const nights = nightsBetween(checkIn, checkOut);
  const { subtotal, serviceFee, total } = stayPrice(listing.priceNaira, nights);
  const clash = clashWith(checkIn, checkOut, taken);
  const dateProblem = !nights
    ? "Pick a check-out day after your check-in day."
    : nights > MAX_NIGHTS
      ? `A stay can be up to ${MAX_NIGHTS} nights. Message the host for longer.`
      : clash
        ? `Already booked ${stayLabel(clash)}. Pick other dates.`
        : "";

  const stepIndex = steps.indexOf(step as (typeof steps)[number]);
  const goTo = (next: Step) => {
    setError("");
    setStep(next);
  };

  const toReview = () => {
    if (!name.trim()) return setError("Add your name.");
    if (phone.replace(/\D/g, "").length < 7)
      return setError("Add a phone number the host can reach you on.");
    if (!/^\S+@\S+\.\S+$/.test(email.trim()))
      return setError("Add an email so we can send you the host's answer.");
    goTo("review");
  };

  const send = async () => {
    setSending(true);
    setError("");
    try {
      await shortletBookingsService.create({
        listingId: listing.id,
        guestName: name.trim(),
        guestPhone: phone.trim(),
        guestEmail: email.trim(),
        guests,
        checkIn,
        checkOut,
      });
      setStep("sent");
    } catch (err) {
      setError(
        serverMessage(
          err,
          "Your request wasn't sent. Check your connection and try again.",
        ),
      );
      // Someone may have just been given these dates.
      shortletBookingsService
        .taken(listing.id)
        .then(setTaken)
        .catch(() => {});
    } finally {
      setSending(false);
    }
  };

  return (
    <Shell>
      {step !== "sent" && (
        <div className="flex items-center justify-center gap-2 mb-8">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-heading font-semibold transition-all ${
                  i <= stepIndex
                    ? "bg-primary text-white shadow-lg shadow-glow/40"
                    : "bg-white/60 text-text-secondary border border-border-light"
                }`}
              >
                {i < stepIndex ? <CheckCircle className="w-4 h-4" /> : i + 1}
              </div>
              <span
                className={`hidden sm:inline text-xs font-medium ${i <= stepIndex ? "text-primary-dark" : "text-text-subtle"}`}
              >
                {stepLabels[s]}
              </span>
              {i < steps.length - 1 && (
                <div
                  className={`w-8 sm:w-12 h-0.5 rounded-full ${i < stepIndex ? "bg-primary" : "bg-border-light"}`}
                />
              )}
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-8 mb-20">
        <div className="flex-1 min-w-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease }}
              className={`${CARD} p-6 sm:p-8`}
            >
              {step === "dates" && (
                <>
                  <Heading>When are you staying?</Heading>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label>
                      <span className={LABEL}>Check-in</span>
                      <input
                        type="date"
                        value={checkIn}
                        min={dayFromNow()}
                        onChange={(e) => {
                          const day = e.target.value;
                          if (!day) return;
                          // Keep the length of the stay when it moves.
                          setCheckOut(addDays(day, nights || 1));
                          setCheckIn(day);
                        }}
                        className={FIELD}
                      />
                    </label>
                    <label>
                      <span className={LABEL}>Check-out</span>
                      <input
                        type="date"
                        value={checkOut}
                        min={addDays(checkIn, 1)}
                        onChange={(e) =>
                          e.target.value && setCheckOut(e.target.value)
                        }
                        className={FIELD}
                      />
                    </label>
                  </div>

                  {dateProblem ? (
                    <Problem>{dateProblem}</Problem>
                  ) : (
                    <div className="mt-5 bg-bg-accent rounded-2xl p-4">
                      <p className="text-primary-dark text-sm font-medium">
                        {dayLabel(checkIn)} to {dayLabel(checkOut)}
                      </p>
                      <p className="text-text-secondary text-xs mt-1">
                        {count(nights, "night")} at {naira(listing.priceNaira)}{" "}
                        a night
                      </p>
                    </div>
                  )}

                  {taken.length > 0 && (
                    <div className="mt-5">
                      <p className={LABEL}>Already booked</p>
                      <div className="flex flex-wrap gap-2">
                        {taken.map((t) => (
                          <span
                            key={t.checkIn}
                            className="px-3 py-1.5 rounded-full bg-white/80 border border-border-light text-text-secondary text-xs"
                          >
                            {stayLabel(t)}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <Actions
                    label="Continue"
                    onNext={() => goTo("details")}
                    disabled={!!dateProblem}
                  />
                </>
              )}

              {step === "details" && (
                <>
                  <Heading>Who's staying?</Heading>
                  <div className="flex items-center justify-between rounded-2xl bg-white/80 border border-border-light px-4 py-3">
                    <span className="text-sm font-medium text-primary-dark">
                      Guests
                    </span>
                    <div className="flex items-center gap-2">
                      <Round
                        label="Fewer guests"
                        disabled={guests <= 1}
                        onClick={() => setGuests(guests - 1)}
                      >
                        <Minus className="w-4 h-4" />
                      </Round>
                      <span className="w-8 text-center font-heading font-bold text-primary-dark text-lg">
                        {guests}
                      </span>
                      <Round
                        label="More guests"
                        disabled={guests >= MAX_GUESTS}
                        onClick={() => setGuests(guests + 1)}
                      >
                        <Plus className="w-4 h-4" />
                      </Round>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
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
                    <label className="sm:col-span-2">
                      <span className={LABEL}>Email</span>
                      <input
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => type("email")(e.target.value)}
                        placeholder="you@example.com"
                        className={FIELD}
                      />
                      <span className="mt-1.5 block text-xs text-text-secondary">
                        We'll send the host's answer here.
                      </span>
                    </label>
                  </div>
                  {error && <Problem>{error}</Problem>}
                  <Actions
                    label="Continue"
                    onNext={toReview}
                    onBack={() => goTo("dates")}
                  />
                </>
              )}

              {step === "review" && (
                <>
                  <Heading>Check your request</Heading>
                  <dl className="text-sm">
                    {[
                      ["Check-in", dayLabel(checkIn)],
                      ["Check-out", dayLabel(checkOut)],
                      ["Guests", String(guests)],
                      ["Name", name],
                      ["Phone", phone],
                      ["Email", email],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="flex items-center justify-between gap-6 py-2.5 border-b border-border-light last:border-0"
                      >
                        <dt className="text-text-secondary">{label}</dt>
                        <dd className="font-medium text-primary-dark text-right break-words min-w-0">
                          {value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <div className="mt-4 bg-bg-accent rounded-2xl p-4">
                    <PriceLine
                      label={`${naira(listing.priceNaira)} × ${count(nights, "night")}`}
                      value={naira(subtotal)}
                    />
                    <PriceLine label="Service fee" value={naira(serviceFee)} />
                    <div className="h-px bg-border-light my-2.5" />
                    <div className="flex justify-between items-baseline">
                      <span className="font-heading font-bold text-primary-dark">
                        Total
                      </span>
                      <span className="font-heading font-bold text-primary-dark text-xl">
                        {naira(total)}
                      </span>
                    </div>
                  </div>
                  <p className="mt-4 text-xs text-text-secondary leading-relaxed">
                    {PAYMENT_NOTE}
                  </p>
                  {(error || clash) && (
                    <Problem>{error || dateProblem}</Problem>
                  )}
                  {clash ? (
                    <Actions
                      label="Change dates"
                      onNext={() => goTo("dates")}
                    />
                  ) : (
                    <Actions
                      label={sending ? "Sending…" : "Send request"}
                      busy={sending}
                      onNext={send}
                      onBack={() => goTo("details")}
                    />
                  )}
                </>
              )}

              {step === "sent" && (
                <div className="text-center py-3">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    className="w-16 h-16 rounded-full bg-primary flex items-center justify-center mx-auto mb-5 shadow-lg shadow-glow/40"
                  >
                    <CheckCircle className="w-8 h-8 text-white" />
                  </motion.div>
                  <h2 className="font-heading font-bold text-primary-dark text-xl">
                    Request sent
                  </h2>
                  <p className="text-text-secondary text-sm mt-2 max-w-sm mx-auto">
                    The host has your request for {dayLabel(checkIn)} to{" "}
                    {dayLabel(checkOut)}. Your stay isn't booked until they
                    accept. We'll email {email} with their answer.
                  </p>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-6">
                    {user?.role === "BUYER" && (
                      <Link
                        to="/dashboard?tab=viewings"
                        className="h-11 px-6 rounded-full bg-primary text-white text-sm font-medium hover:bg-primary-dark transition-colors inline-flex items-center gap-2"
                      >
                        See your stays <ArrowRight className="w-4 h-4" />
                      </Link>
                    )}
                    <Link
                      to="/shortlet"
                      className="h-11 px-6 rounded-full border border-border-light bg-white/80 text-primary-dark text-sm font-medium hover:bg-primary hover:text-white hover:border-primary transition-all inline-flex items-center"
                    >
                      Browse more shortlets
                    </Link>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* The home being booked */}
        <div className="lg:w-85 shrink-0">
          <div
            className={`${CARD} overflow-hidden sticky top-[calc(2rem+var(--dl-bar-h))]`}
          >
            <img
              src={listing.coverImage}
              alt={listing.title}
              onError={handleBannerError}
              className="w-full h-44 object-cover"
            />
            <div className="p-5">
              <p className="font-heading font-bold text-primary-dark text-xl">
                {naira(listing.priceNaira)}{" "}
                <span className="text-text-secondary text-sm font-normal">
                  a night
                </span>
              </p>
              <h3 className="font-medium text-primary-dark text-sm mt-1.5">
                {listing.title}
              </h3>
              <p className="text-text-secondary text-xs flex items-center gap-1 mt-1">
                <MapPin className="w-3 h-3 shrink-0" />{" "}
                {listing.address || listing.location}
              </p>
              <div className="flex items-center gap-3 text-text-secondary text-xs mt-3">
                {listing.rating > 0 && (
                  <span className="flex items-center gap-1">
                    <Star className="w-3 h-3 text-[#F5A623] fill-[#F5A623]" />{" "}
                    {listing.rating}
                  </span>
                )}
                {listing.beds > 0 && (
                  <span className="flex items-center gap-1">
                    <Bed className="w-3 h-3" /> {count(listing.beds, "bed")}
                  </span>
                )}
                {listing.baths > 0 && (
                  <span className="flex items-center gap-1">
                    <Bath className="w-3 h-3" />{" "}
                    {count(listing.baths, "bath")}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
};

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f5f0eb]">
      <Navbar />
      <main className="w-full px-6 md:px-12 lg:px-20 pt-5 pb-0">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-2 text-text-secondary text-sm mb-8">
            <Link to="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link
              to="/shortlet"
              className="hover:text-primary transition-colors"
            >
              Shortlet
            </Link>
            <span>/</span>
            <span className="text-primary-dark font-medium">
              Request to book
            </span>
          </div>
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}

const Heading = ({ children }: { children: ReactNode }) => (
  <h2 className="font-heading font-bold text-primary-dark text-lg mb-5">
    {children}
  </h2>
);

const Problem = ({ children }: { children: ReactNode }) => (
  <p
    role="alert"
    className="mt-5 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700"
  >
    {children}
  </p>
);

const PriceLine = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between text-sm py-0.5">
    <span className="text-text-secondary">{label}</span>
    <span className="text-primary-dark font-medium">{value}</span>
  </div>
);

function Round({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="w-10 h-10 rounded-full bg-bg-accent flex items-center justify-center text-primary-dark hover:bg-primary hover:text-white transition-all disabled:opacity-40 disabled:pointer-events-none"
    >
      {children}
    </button>
  );
}

function Actions({
  label,
  onNext,
  onBack,
  disabled,
  busy,
}: {
  label: string;
  onNext: () => void;
  onBack?: () => void;
  disabled?: boolean;
  busy?: boolean;
}) {
  return (
    <div className="flex items-center justify-between mt-6">
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          disabled={busy}
          className="h-11 flex items-center gap-1.5 text-sm font-medium text-text-secondary hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
      ) : (
        <span />
      )}
      <button
        type="button"
        onClick={onNext}
        disabled={disabled || busy}
        className="h-11 flex items-center gap-2 px-8 rounded-full bg-primary text-white font-heading font-semibold text-sm shadow-lg shadow-glow/40 hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:pointer-events-none"
      >
        {label}
        {busy ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <ArrowRight className="w-4 h-4" />
        )}
      </button>
    </div>
  );
}

export default ShortletBooking;
