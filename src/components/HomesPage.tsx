// One page for homes to buy, rent or stay in, as in the phone app. Buy, Rent
// and Shortlet each pass in their own words, prices and home types.
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ChevronDown, Search, SearchX, X } from "lucide-react";
import { useListings } from "../api/hooks";
import listingsService, { type ListListingsParams } from "../api/services/listings";
import type { Listing } from "../api/types";
import Seo from "./Seo";
import Navbar from "./Home/Navbar";
import Footer from "./Home/Footer";
import { listingToTile } from "./Home/tileData";
import AdSlot from "./ui/AdSlot";
import EmptyState from "./ui/EmptyState";
import HomeCard, { HomeCardSkeleton } from "./ui/HomeCard";
import SaveSearchButton from "./ui/SaveSearchButton";
import { Stage } from "./ui/stage";
import { BouncyLoader } from "./agent/ui";

type Option = { value: string; label: string };

const KINDS = [
  { type: "SALE", label: "Buy", path: "/buy" },
  { type: "RENT", label: "Rent", path: "/rent" },
  { type: "SHORTLET", label: "Shortlet", path: "/shortlet" },
] as const;

const BEDS: Option[] = [
  { value: "", label: "Any beds" },
  ...["1", "2", "3", "4"].map((n) => ({ value: n, label: `${n}+ beds` })),
];
const BATHS: Option[] = [
  { value: "", label: "Any baths" },
  ...["1", "2", "3"].map((n) => ({ value: n, label: `${n}+ baths` })),
];
const SORTS: Option[] = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Lowest price" },
  { value: "price_desc", label: "Highest price" },
  { value: "top_rated", label: "Top rated" },
];
const TYPE_LABELS: Record<string, string> = {
  "Flat / Apartment": "Flats & apartments",
  House: "Houses",
  Land: "Land",
  Commercial: "Commercial",
};

const PAGE_SIZE = 12;
const NONE = { search: "", price: "", beds: "", baths: "", kind: "" };

function PillSelect({
  label,
  value,
  options,
  onChange,
  dark = false,
}: {
  label: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
  dark?: boolean;
}) {
  const on = dark && value !== options[0].value;
  return (
    <span className="relative inline-flex shrink-0">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`h-11 cursor-pointer appearance-none rounded-full pl-4 pr-9 text-sm font-semibold transition-colors [&>option]:bg-white [&>option]:text-ink ${
          on
            ? "bg-lime text-stage"
            : dark
              ? "border border-white/15 bg-white/10 text-white hover:bg-white/20"
              : "bg-tile text-ink hover:bg-surface-2"
        }`}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        className={`pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 ${on || !dark ? "" : "text-white/70"}`}
      />
    </span>
  );
}

export interface HomesPageProps {
  type: "SALE" | "RENT" | "SHORTLET";
  title: string;
  body: string;
  /** "home for sale" / "homes for sale" */
  noun: [one: string, many: string];
  prices: Option[];
  /** Home types offered before the live ones arrive. */
  kinds: string[];
  seo: { title: string; description: string; path: string; keywords: string };
  /** Offer the "Furnished" switch. */
  furnishable?: boolean;
  /** More controls in the dark top. */
  extra?: ReactNode;
  cardFooter?: (home: Listing) => ReactNode;
  children?: ReactNode;
}

export default function HomesPage({
  type,
  title,
  body,
  noun,
  prices,
  kinds,
  seo,
  furnishable = false,
  extra,
  cardFooter,
  children,
}: HomesPageProps) {
  const [searchParams] = useSearchParams();
  // Prefilled when arriving from the home page or the search in the menu bar.
  const arrived = searchParams.get("q") ?? "";
  const [filters, setFilters] = useState({ ...NONE, search: arrived });
  const [cameWith, setCameWith] = useState(arrived);
  const [term, setTerm] = useState(arrived);
  const [sort, setSort] = useState("newest");
  const [furnished, setFurnished] = useState(false);
  const [liveKinds, setLiveKinds] = useState<string[]>();
  const [homes, setHomes] = useState<Listing[]>([]);
  const results = useRef<HTMLElement>(null);
  const more = useRef<HTMLDivElement>(null);
  const searchId = useId();
  const set = (change: Partial<typeof NONE>) => setFilters((f) => ({ ...f, ...change }));

  // Searching again from the menu bar while already on this page.
  if (arrived !== cameWith) {
    setCameWith(arrived);
    setTerm(arrived);
    set({ search: arrived });
  }

  const { items, loading, error, total, page, pages, nextPage, updateParams, params, refetch } =
    useListings({ type, limit: PAGE_SIZE, search: arrived.trim() || undefined, sort: "newest" });

  useEffect(() => {
    const timer = setTimeout(() => setTerm(filters.search), 400);
    return () => clearTimeout(timer);
  }, [filters.search]);

  useEffect(() => {
    if (type === "SHORTLET") return;
    listingsService
      .getStats(type)
      .then((stats: { byType?: Record<string, number> }) =>
        setLiveKinds(Object.keys(stats.byType ?? {})),
      )
      .catch(() => {});
  }, [type]);

  const { price, beds, baths, kind } = filters;
  useEffect(() => {
    const [min, max] = price ? price.split("-").map(Number) : [];
    updateParams({
      search: term.trim() || undefined,
      propertyType: kind || undefined,
      minBeds: beds ? Number(beds) : undefined,
      minBaths: baths ? Number(baths) : undefined,
      minPrice: min || undefined,
      maxPrice: max || undefined,
      sort: sort as ListListingsParams["sort"],
    });
  }, [term, price, beds, baths, kind, sort, updateParams]);

  // Page 1 replaces the list; later pages add to it.
  useEffect(() => {
    setHomes((shown) => {
      if (page <= 1) return items;
      const seen = new Set(shown.map((home) => home.id));
      return [...shown, ...items.filter((home) => !seen.has(home.id))];
    });
  }, [items, page]);

  // The server can't filter by furnished, so look through what has loaded.
  const shown = useMemo(
    () => (furnished ? homes.filter((home) => home.features?.some((f) => /furnish/i.test(f))) : homes),
    [homes, furnished],
  );
  const hasMore = page < pages;

  useEffect(() => {
    if (!hasMore || loading || error || !more.current) return;
    const watcher = new IntersectionObserver(([entry]) => entry.isIntersecting && nextPage(), {
      rootMargin: "600px",
    });
    watcher.observe(more.current);
    return () => watcher.disconnect();
  }, [hasMore, loading, error, nextPage, shown.length]);

  const kindOptions: Option[] = [
    { value: "", label: "Any type" },
    ...(liveKinds?.length ? liveKinds : kinds).map((k) => ({ value: k, label: TYPE_LABELS[k] ?? k })),
  ];
  const chosen = [
    term.trim() && { label: term.trim(), clear: () => { set({ search: "" }); setTerm(""); } },
    price && { label: prices.find((o) => o.value === price)?.label ?? "Price", clear: () => set({ price: "" }) },
    beds && { label: `${beds}+ beds`, clear: () => set({ beds: "" }) },
    baths && { label: `${baths}+ baths`, clear: () => set({ baths: "" }) },
    kind && { label: TYPE_LABELS[kind] ?? kind, clear: () => set({ kind: "" }) },
    furnished && { label: "Furnished", clear: () => setFurnished(false) },
  ].filter((item) => !!item);
  const clearAll = () => {
    setFilters(NONE);
    setTerm("");
    setFurnished(false);
  };
  const count = furnished ? shown.length : total;
  const card = (home: Listing) => (
    <HomeCard
      key={home.id}
      data={{ ...listingToTile(home), location: home.address || home.location }}
      rating={home.rating}
      footer={cardFooter?.(home)}
    />
  );

  return (
    <div className="min-h-screen bg-white">
      <Seo {...seo} />
      <Navbar />
      <Stage title={title} body={body}>
        <nav aria-label="What are you looking for?" className="flex w-full max-w-md rounded-full bg-white/10 p-1">
          {KINDS.map((item) => (
            <Link
              key={item.type}
              to={item.path}
              aria-current={item.type === type ? "page" : undefined}
              className={`flex h-11 flex-1 items-center justify-center rounded-full text-sm font-bold transition-colors ${
                item.type === type ? "bg-lime text-stage" : "text-white hover:bg-white/10"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            setTerm(filters.search);
            results.current?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
          className="mt-4 flex h-15 max-w-2xl items-center rounded-full bg-white p-1.5 pl-5 focus-within:ring-3 focus-within:ring-lime"
        >
          <Search className="h-5 w-5 shrink-0 text-ink-3" aria-hidden="true" />
          <label htmlFor={searchId} className="sr-only">
            Area, estate or property
          </label>
          <input
            id={searchId}
            value={filters.search}
            onChange={(e) => set({ search: e.target.value })}
            placeholder="Area, estate or property"
            className="h-full min-w-0 flex-1 bg-transparent px-3 text-base text-ink outline-none placeholder:text-ink-3"
          />
          <button className="h-12 shrink-0 rounded-full bg-primary px-6 text-[15px] font-bold text-white transition-colors hover:bg-primary-press">
            Search
          </button>
        </form>
        {/* One row that slides on a phone, and wraps where there is room. */}
        <div className="hide-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
          <PillSelect dark label="Price" value={price} options={prices} onChange={(v) => set({ price: v })} />
          <PillSelect dark label="Bedrooms" value={beds} options={BEDS} onChange={(v) => set({ beds: v })} />
          <PillSelect dark label="Bathrooms" value={baths} options={BATHS} onChange={(v) => set({ baths: v })} />
          <PillSelect dark label="Property type" value={kind} options={kindOptions} onChange={(v) => set({ kind: v })} />
          {furnishable && (
            <button
              type="button"
              aria-pressed={furnished}
              onClick={() => setFurnished((on) => !on)}
              className={`h-11 shrink-0 rounded-full px-4 text-sm font-semibold transition-colors ${
                furnished ? "bg-lime text-stage" : "border border-white/15 bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              Furnished
            </button>
          )}
        </div>
        {extra}
      </Stage>

      <main ref={results} className="mx-auto max-w-7xl scroll-mt-16 px-5 pb-20 pt-8 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <h2 aria-live="polite" className="text-lg font-bold text-ink">
            {loading && homes.length === 0
              ? "Finding homes…"
              : `${count.toLocaleString()} ${noun[count === 1 ? 0 : 1]}`}
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <SaveSearchButton filters={{ ...params, search: filters.search.trim() || undefined }} />
            <PillSelect label="Sort by" value={sort} options={SORTS} onChange={setSort} />
          </div>
        </div>

        {chosen.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {chosen.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.clear}
                aria-label={`Remove ${item.label}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-stage pl-3.5 pr-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary"
              >
                {item.label}
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ))}
            <button type="button" onClick={clearAll} className="h-9 px-2 text-sm font-bold text-primary hover:underline">
              Clear all
            </button>
          </div>
        )}

        <div className="mt-6">
          {error && homes.length === 0 ? (
            <EmptyState
              icon={<SearchX className="h-9 w-9" />}
              title="These homes could not be loaded"
              description="Check your connection, then try again."
              actions={[{ label: "Try again", onClick: refetch }]}
            />
          ) : loading && homes.length === 0 ? (
            <div className="homes-grid">
              {Array.from({ length: 6 }, (_, i) => (
                <HomeCardSkeleton key={i} />
              ))}
            </div>
          ) : shown.length === 0 && !hasMore ? (
            <EmptyState
              icon={<SearchX className="h-9 w-9" />}
              title={`No ${noun[1]} found`}
              description={
                term.trim()
                  ? `Nothing matches “${term.trim()}”. Try another area or fewer filters.`
                  : "Nothing matches these filters. Try a wider price range."
              }
              actions={[{ label: "Clear all filters", onClick: clearAll }]}
            />
          ) : (
            <div className="homes-grid">
              {shown.slice(0, 6).map(card)}
              {shown.length > 3 && (
                <div key="ad" className="homes-ad empty:hidden">
                  <AdSlot placement="HOME_FEED" />
                </div>
              )}
              {shown.slice(6).map(card)}
            </div>
          )}
        </div>

        {homes.length > 0 && (
          <div ref={more} className="grid min-h-24 place-items-center pt-10 text-sm text-ink-3">
            {error ? (
              <button type="button" onClick={refetch} className="h-11 rounded-full bg-tile px-5 font-semibold text-ink">
                Loading stopped. Try again
              </button>
            ) : loading ? (
              <BouncyLoader label="Loading more homes…" />
            ) : !hasMore && shown.length > 0 ? (
              <p>You’ve seen them all.</p>
            ) : null}
          </div>
        )}
        {children}
      </main>
      <Footer />
    </div>
  );
}
