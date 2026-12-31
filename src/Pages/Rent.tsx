import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import HomesPage from "../components/HomesPage";

const PRICES = [
  { value: "", label: "Any budget" },
  { value: "0-3000000", label: "Up to ₦3M/yr" },
  { value: "3000000-8000000", label: "₦3M – ₦8M/yr" },
  { value: "8000000-15000000", label: "₦8M – ₦15M/yr" },
  { value: "15000000-0", label: "₦15M+/yr" },
];

export default function Rent() {
  return (
    <HomesPage
      type="RENT"
      title="Your next *home*, one message away"
      body="Find a place to rent, then talk straight to the agent who looks after it."
      noun={["home to rent", "homes to rent"]}
      prices={PRICES}
      kinds={["Flat / Apartment", "House"]}
      furnishable
      seo={{
        title: "Properties for Rent in Nigeria",
        description:
          "Find apartments, duplexes and houses for rent across Nigeria, and talk straight to the agent who manages each one.",
        path: "/rent",
        keywords:
          "rent property Nigeria, apartments for rent Lagos, houses for rent Nigeria, rent in Lekki, PropertyLoop rentals",
      }}
    >
      <aside className="mt-8 flex flex-col items-start justify-between gap-6 rounded-[30px] bg-primary-soft p-7 sm:p-10 md:flex-row md:items-center">
        <div>
          <h2 className="font-display text-3xl tracking-[-0.01em] text-primary-ink">
            New to renting on PropertyLoop?
          </h2>
          <p className="mt-2 max-w-xl text-base leading-relaxed text-primary-ink/80">
            See how viewings, rental applications and deposits work before you start.
          </p>
        </div>
        <Link
          to="/how-it-works"
          className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-primary px-6 text-[15px] font-bold text-white transition-colors hover:bg-primary-press"
        >
          How renting works
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </aside>
    </HomesPage>
  );
}
