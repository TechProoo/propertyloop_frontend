import StoreLogo from "../components/StoreLogo";
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  
  Store,
  BadgeCheck,
  Star,
  Package,
  
  TrendingUp,
  Sofa,
  Hammer,
  Lamp,
  Wrench,
  Trees,
  Zap,
  ShieldCheck,
  Truck,
  ChevronRight,
  Percent,
  Users,
  ShoppingBag,
} from "lucide-react";
import Navbar from "../components/Home/Navbar";
import Footer from "../components/Home/Footer";
import Seo from "../components/Seo";
import { TEASER_STORES, type StoreTeaser } from "../data/storefronts";
import marketplaceService, {
  type ProductWithStore,
} from "../api/services/marketplace";
import { useStoreCart } from "../context/StoreCartContext";
import { matchesSearch, sameCategory } from "../lib/storeCategories";
import { ratingText } from "../lib/rating";
import { Stage, StageSearch, stageGhost } from "../components/ui/stage";

/* ─── Hub ────────────────────────────────────────────────────────────────────
 *
 * Live stores and trending products come from the marketplace API; the static
 * TEASER_STORES sit beside them as "opening soon" cards so the directory looks
 * fuller than it is while vendors are still onboarding.
 */

const CATEGORIES = [
  { icon: Sofa, label: "Furniture" },
  { icon: Lamp, label: "Lighting & Decor" },
  { icon: Hammer, label: "Building Materials" },
  { icon: Zap, label: "Smart Home" },
  { icon: Wrench, label: "Tools & Hardware" },
  { icon: Trees, label: "Landscaping" },
] as const;

/* ─── Formatting helpers ─────────────────────────────────────────────────── */

const naira = (n: number) => "₦" + n.toLocaleString("en-NG");

const ProductCard = ({ p }: { p: ProductWithStore }) => (
  <Link
    to={`/store/${p.storeSlug}/product/${p.id}`}
    className="group relative overflow-hidden rounded-[28px] bg-tile hover: hover:-translate-y-0.5 transition-all duration-300"
  >
    <div className="aspect-square overflow-hidden">
      <img
        src={p.image}
        alt={p.name}
        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
      />
    </div>
    <div className="p-4">
      <p className="text-ink-3 text-[11px] uppercase tracking-wide font-semibold">
        {p.storeName}
      </p>
      <h3 className="font-heading font-bold text-ink text-sm mt-0.5 line-clamp-2">
        {p.name}
      </h3>
      <div className="mt-3 flex items-center justify-between">
        <p className="font-heading font-bold text-ink text-base">
          {naira(p.priceNaira)}
        </p>
        <span className="inline-flex items-center gap-1 text-xs text-ink-2">
          <Star className="h-3 w-3 text-accent fill-accent" />
          {ratingText(p.rating)}
        </span>
      </div>
    </div>
  </Link>
);

/* ─── Page ───────────────────────────────────────────────────────────────── */

const MarketplaceHub = () => {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState("");
  // Open filtered when a category is deep-linked from the home showcase.
  const [activeCategory, setActiveCategory] = useState<string>(
    () => searchParams.get("category") || "All",
  );
  const { count: cartCount } = useStoreCart();

  const [liveStores, setLiveStores] = useState<StoreTeaser[]>([]);
  const [trending, setTrending] = useState<ProductWithStore[]>([]);
  const [found, setFound] = useState<{ q: string; items: ProductWithStore[]; total: number }>();

  useEffect(() => {
    let cancelled = false;
    marketplaceService
      .listStores()
      .then((s) => {
        if (!cancelled) setLiveStores(s);
      })
      .catch(() => undefined);
    marketplaceService
      .listProducts({ sort: "popular", limit: 4 })
      .then((res) => {
        if (!cancelled) setTrending(res.items);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  // Products for whatever is typed, once the typing pauses.
  const search = query.trim();
  useEffect(() => {
    if (!search) return;
    let cancelled = false;
    const wait = setTimeout(() => {
      marketplaceService
        .listProducts({ search, limit: 8 })
        .then((res) => {
          if (!cancelled) setFound({ q: search, items: res.items, total: res.total });
        })
        .catch(() => {
          if (!cancelled) setFound({ q: search, items: [], total: 0 });
        });
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(wait);
    };
  }, [search]);
  const searching = !!search && found?.q !== search;
  const foundProducts = search && !searching ? found!.items : [];
  const allProductsLink = search
    ? `/marketplace/products?q=${encodeURIComponent(search)}`
    : "/marketplace/products";

  const showResults = () =>
    document.getElementById("results")?.scrollIntoView({ behavior: "smooth" });

  const featuredStores = useMemo<StoreTeaser[]>(
    () => [...liveStores, ...TEASER_STORES],
    [liveStores],
  );

  const visibleStores = featuredStores.filter((s) => {
    const matchesCategory =
      activeCategory === "All" || sameCategory(s.category, activeCategory);
    const matchesQuery =
      !search || matchesSearch(search, s.name, s.tagline, s.category);
    return matchesCategory && matchesQuery;
  });

  return (
    <div className="min-h-screen bg-white">
      <Seo
        title="PropertyLoop Marketplace"
        description="Shop vendor storefronts for furniture, building materials, smart home and more. Each store runs on PropertyLoop."
        path="/marketplace"
      />
      <Navbar />
<Stage title="Every store you need for your *next home*" body="Furniture, lighting, building materials and more, from stores run by Nigerian sellers. You pay securely with Paystack."><StageSearch value={query} onChange={setQuery} onSubmit={showResults} placeholder="Store, category or product" /><div className="mt-4 flex flex-wrap gap-2"><Link to="/marketplace/products" className={stageGhost}><Package className="h-4 w-4" aria-hidden="true" /> All products</Link><Link to="/marketplace/cart" className={stageGhost}><ShoppingBag className="h-4 w-4" aria-hidden="true" /> Cart{cartCount > 0 && <span className="grid h-6 min-w-6 place-items-center rounded-full bg-lime px-1.5 text-xs font-bold text-stage">{cartCount}</span>}</Link></div></Stage>

            

      <main className="page py-14">
        {/* ─── Categories strip ───────────────────────────────────────── */}
        <section>
          <div className="flex items-end justify-between mb-5">
            <div>
              <h2 className="font-display text-ink text-2xl">
                Shop by category
              </h2>
              <p className="text-ink-2 text-sm mt-1">
                Discover vendors across every room of the home.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {CATEGORIES.map(({ icon: Icon, label }) => (
              <button
                key={label}
                onClick={() => setActiveCategory(label)}
                className={`group rounded-2xl border p-4 text-left transition-all ${
                  activeCategory === label
                    ? "bg-stage border-stage text-white"
                    : "bg-white border-line text-ink hover:border-primary"
                }`}
              >
                <span
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-xl mb-3 ${
                    activeCategory === label
                      ? "bg-white/10 text-white"
                      : "bg-primary/10 text-primary"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <p className="font-heading font-bold text-sm leading-tight">
                  {label}
                </p>
              </button>
            ))}
          </div>
          {activeCategory !== "All" && (
            <button
              onClick={() => setActiveCategory("All")}
              className="mt-4 text-xs font-semibold text-primary hover:underline"
            >
              Clear category filter
            </button>
          )}
        </section>

        <div id="results" className="scroll-mt-24" />
        {/* ─── Products matching the search ───────────────────────────── */}
        {foundProducts.length > 0 && (
          <section className="mt-16">
            <div className="flex items-end justify-between gap-4 mb-5">
              <h2 className="font-display text-ink text-2xl min-w-0 break-words">
                Products matching “{search}”
              </h2>
              {found!.total > foundProducts.length && (
                <Link
                  to={allProductsLink}
                  className="shrink-0 inline-flex items-center gap-1.5 text-primary text-sm font-semibold hover:underline"
                >
                  See all {found!.total}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              {foundProducts.map((p) => (
                <ProductCard key={p.id} p={p} />
              ))}
            </div>
          </section>
        )}

        {/* ─── Featured stores ────────────────────────────────────────── */}
        {/* With products found and no store matching, the products are the answer. */}
        {!(visibleStores.length === 0 && foundProducts.length > 0) && (
        <section className="mt-16">
          <div className="flex items-end justify-between mb-5">
            <div>
              <h2 className="font-display text-ink text-2xl">
                {search ? "Stores" : "Featured storefronts"}
              </h2>
              <p className="text-ink-2 text-sm mt-1">
                Shops selling on PropertyLoop.
              </p>
            </div>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-ink-2 text-xs">
              <TrendingUp className="h-3.5 w-3.5" />
              Updated weekly
            </span>
          </div>

          {visibleStores.length === 0 ? (
            <div className="text-center py-16 bg-tile rounded-[28px]">
              <div className="w-14 h-14 mx-auto rounded-full bg-white border border-line flex items-center justify-center mb-3">
                <Store className="w-6 h-6 text-ink-3" />
              </div>
              <h3 className="font-heading font-bold text-ink text-lg">
                {searching
                  ? "Searching…"
                  : search
                    ? `Nothing found for “${search}”`
                    : `No ${activeCategory.toLowerCase()} stores yet`}
              </h3>
              {!searching && (
                <p className="text-ink-2 text-sm mt-1">
                  Try a different category or search.
                </p>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleStores.map((s) => (
                <article
                  key={s.slug}
                  className="group relative overflow-hidden rounded-[28px] bg-tile hover: hover:-translate-y-0.5 transition-all duration-300 flex flex-col"
                >
                  <div
                    className="relative h-36 overflow-hidden"
                    style={{ backgroundColor: s.accent }}
                  >
                    <img
                      src={s.banner || undefined}
                      alt=""
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background: `linear-gradient(135deg, ${s.accent}55 0%, transparent 45%)`,
                      }}
                    />
                    {!s.live && (
                      <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-sm text-white text-[10px] font-bold uppercase tracking-wide">
                        Opening soon
                      </span>
                    )}
                  </div>

                  <div className="relative px-5 pb-5 -mt-10 flex-1 flex flex-col">
                    <div className="flex items-end justify-between mb-3">
                      <div className="h-16 w-16 rounded-2xl overflow-hidden border-4 border-white shadow-md bg-white">
                        <StoreLogo logo={s.logo} name={s.name} />
                      </div>
                      {s.verified && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-semibold">
                          <BadgeCheck className="h-3 w-3" />
                          Verified
                        </span>
                      )}
                    </div>

                    <h3 className="font-heading font-bold text-ink text-base leading-tight">
                      {s.name}
                    </h3>
                    <p className="text-ink-2 text-xs mt-0.5">
                      {s.category}
                    </p>
                    <p className="text-ink-2 text-sm mt-2 line-clamp-2">
                      {s.tagline}
                    </p>

                    <div className="mt-4 flex items-center gap-3 text-xs text-ink-2">
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3 w-3 text-accent fill-accent" />
                        <span className="font-semibold text-ink">
                          {ratingText(s.rating)}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Package className="h-3 w-3" />
                        {s.productsCount} products
                      </span>
                    </div>

                    <Link
                      to={s.live ? `/store/${s.slug}` : "#"}
                      aria-disabled={!s.live}
                      onClick={(e) => {
                        if (!s.live) e.preventDefault();
                      }}
                      className={`mt-5 h-10 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
                        s.live
                          ? "bg-stage text-white hover:bg-black"
                          : "bg-black/5 text-ink-3 cursor-not-allowed"
                      }`}
                    >
                      {s.live ? "Visit store" : "Opening soon"}
                      {s.live && <ArrowRight className="h-3.5 w-3.5" />}
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
        )}

        {/* ─── Trending products ──────────────────────────────────────── */}
        <section className="mt-16">
          <div className="flex items-end justify-between mb-5">
            <div>
              <h2 className="font-display text-ink text-2xl">
                Trending across stores
              </h2>
              <p className="text-ink-2 text-sm mt-1">
                What buyers are ordering this week.
              </p>
            </div>
            <Link
              to="/marketplace/products"
              className="inline-flex items-center gap-1.5 text-primary text-sm font-semibold hover:underline"
            >
              See all products
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {trending.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        </section>

        {/* ─── Sell on marketplace CTA ─────────────────────────────────── */}
        <section className="mt-16 relative overflow-hidden rounded-[28px] p-8 lg:p-12">
          <div className="absolute inset-0 bg-gradient-to-br from-stage via-primary to-stage/80" />
          <span className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-amber-300/20 blur-3xl" />
          <span className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-emerald-300/20 blur-3xl" />

          <div className="relative z-10 grid lg:grid-cols-2 gap-10 items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/15 text-amber-200 text-[11px] font-semibold tracking-wide uppercase">
                <Store className="h-3 w-3" />
                For vendors
              </span>
              <h2 className="font-display mt-4 text-3xl sm:text-4xl text-white tracking-tight">
                Open your branded storefront on PropertyLoop
              </h2>
              <p className="mt-4 text-white/80 text-sm sm:text-base max-w-md">
                Your own URL, logo and inventory. Send your customers straight to your store, let realtors recommend your products to their clients, and keep the vast majority of every sale. We only earn when you earn.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/onboarding?role=vendor"
                  className="h-11 px-6 rounded-full bg-white text-ink text-sm font-bold inline-flex items-center gap-2 hover:bg-white/90 transition-colors shadow"
                >
                  Start selling
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/pricing#marketplace"
                  className="h-11 px-6 rounded-full bg-white/10 border border-white/20 text-white text-sm font-semibold hover:bg-white/20 transition-colors backdrop-blur-sm inline-flex items-center gap-2"
                >
                  See commission rates
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  icon: Store,
                  title: "Your own store",
                  body: "Branded URL, logo, colours. Looks like your site, not ours.",
                },
                {
                  icon: Percent,
                  title: "Keep more sales",
                  body: "Commission is 5% or 7% of a sale. No listing fees.",
                },
                {
                  icon: Users,
                  title: "Realtor referrals",
                  body: "Agents share your store with their own link, and you see which orders they sent.",
                },
                {
                  icon: Truck,
                  title: "You run delivery",
                  body: "Paid orders show you the buyer's address and phone number, and you set the delivery price and keep it.",
                },
              ].map(({ icon: Icon, title, body }) => (
                <div
                  key={title}
                  className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-white">
                    <Icon className="h-4 w-4" />
                  </span>
                  <p className="mt-3 font-heading font-bold text-white text-sm">
                    {title}
                  </p>
                  <p className="text-white/60 text-xs leading-relaxed mt-0.5">
                    {body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Buyer trust strip ───────────────────────────────────────── */}
        <section className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            {
              icon: ShieldCheck,
              title: "Buyer protection",
              body: "Checkout and refunds secured by PropertyLoop.",
            },
            {
              icon: Star,
              title: "Reviews that matter",
              body: "Only buyers who ordered can rate a store.",
            },
          ].map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="rounded-[24px] bg-tile p-5 flex items-start gap-3"
            >
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="font-heading font-bold text-ink text-sm">
                  {title}
                </p>
                <p className="text-ink-2 text-xs leading-relaxed mt-0.5">
                  {body}
                </p>
              </div>
            </div>
          ))}
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default MarketplaceHub;
