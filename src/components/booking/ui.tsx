// Shared by the pages where someone asks for a home: a shortlet stay or a rental.
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Bath,
  Bed,
  CheckCircle,
  Loader2,
  MapPin,
  Star,
} from "lucide-react";
import Navbar from "../Home/Navbar";
import Footer from "../Home/Footer";
import { handleBannerError } from "../../lib/bannerFallback";
import { count, naira } from "../../lib/stay";
import type { Listing } from "../../api/types";

export const CARD =
  "bg-white/70 backdrop-blur-md border border-white/40 rounded-[20px] shadow-[0_4px_16px_rgba(0,0,0,0.06)]";
export const FIELD =
  "w-full h-11 px-4 rounded-2xl bg-white/80 border border-border-light text-primary-dark text-sm placeholder:text-text-subtle focus:outline-none focus:border-primary transition-colors";
export const LABEL =
  "text-xs font-heading font-semibold text-primary-dark mb-1.5 block";


export function BookingShell({
  back,
  here,
  children,
}: {
  back: { to: string; label: string };
  here: string;
  children: ReactNode;
}) {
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
            <Link to={back.to} className="hover:text-primary transition-colors">
              {back.label}
            </Link>
            <span>/</span>
            <span className="text-primary-dark font-medium">{here}</span>
          </div>
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export const Heading = ({ children }: { children: ReactNode }) => (
  <h2 className="font-heading font-bold text-primary-dark text-lg mb-5">
    {children}
  </h2>
);

export const Problem = ({ children }: { children: ReactNode }) => (
  <p
    role="alert"
    className="mt-5 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700"
  >
    {children}
  </p>
);

/** The home being asked for, beside the form. */
export function HomeSummary({
  listing,
  per,
}: {
  listing: Listing;
  per: string;
}) {
  return (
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
              {per}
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
                <Bath className="w-3 h-3" /> {count(listing.baths, "bath")}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export const SentTick = () => (
  <motion.div
    initial={{ scale: 0 }}
    animate={{ scale: 1 }}
    transition={{ type: "spring", stiffness: 300, damping: 20 }}
    className="w-16 h-16 rounded-full bg-primary flex items-center justify-center mx-auto mb-5 shadow-lg shadow-glow/40"
  >
    <CheckCircle className="w-8 h-8 text-white" />
  </motion.div>
);

export function Round({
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

export function Actions({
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
