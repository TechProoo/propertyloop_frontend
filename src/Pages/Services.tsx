import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Search,
  SlidersHorizontal,
  MapPin,
  ChevronDown,
  Star,
  Shield,
  ShieldCheck,
  CheckCircle,
  Wrench,
  Zap,
  HardHat,
  Sparkles,
  Paintbrush,
  PipetteIcon,
  Hammer,
  Leaf,
  Wind,
  LayoutGrid,
} from "lucide-react";
import Navbar from "../components/Home/Navbar";
import Footer from "../components/Home/Footer";
import { useVendors } from "../api/hooks";
import vendorsService from "../api/services/vendors";
import BookmarkButton from "../components/ui/BookmarkButton";
import FallbackImg from "../assets/fallback.png";
import { Stage } from "../components/ui/stage";

/* ─── Data ─── */

const categoryIcons: Record<string, React.ReactNode> = {
  Building: <HardHat className="w-5 h-5" />,
  Carpentry: <Hammer className="w-5 h-5" />,
  Cleaning: <Sparkles className="w-5 h-5" />,
  Electrical: <Zap className="w-5 h-5" />,
  HVAC: <Wind className="w-5 h-5" />,
  Landscaping: <Leaf className="w-5 h-5" />,
  Painting: <Paintbrush className="w-5 h-5" />,
  Plaster: <PipetteIcon className="w-5 h-5" />,
  Plumbing: <Wrench className="w-5 h-5" />,
};

const locations = [
  "All Locations",
  "Lekki",
  "Victoria Island",
  "Ikoyi",
  "Ajah",
  "Gbagada",
  "Surulere",
  "Ikeja",
  "Maryland",
  "Yaba",
  "Magodo",
  "Ojodu",
];

const ratingFilters = ["Any Rating", "4.5+", "4.7+", "4.9+"];

/* ─── Component ─── */

const Services = () => {
  const [activeCategory, setActiveCategory] = useState("All Services");
  const [activeLocation, setActiveLocation] = useState("All Locations");
  const [activeRating, setActiveRating] = useState("Any Rating");
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [categorySearch, setCategorySearch] = useState("");
  const [stats, setStats] = useState<any>(null);

  const minRating =
    activeRating === "Any Rating"
      ? undefined
      : parseFloat(activeRating.replace("+", ""));

  const {
    items: apiVendors,
    loading,
    updateParams,
  } = useVendors({
    category: activeCategory === "All Services" ? undefined : activeCategory,
    location: activeLocation === "All Locations" ? undefined : activeLocation,
    search: searchQuery || undefined,
    minRating,
    limit: 50,
  });

  // Fetch vendor stats
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await vendorsService.getPublicStats();
        setStats(data);
      } catch (err) {
        console.error("Failed to fetch vendor stats:", err);
      }
    };
    fetchStats();
  }, []);

  // Build categories from stats
  const categories = stats
    ? [
        {
          icon: <LayoutGrid className="w-5 h-5" />,
          label: "All Services",
          count: stats.total || 0,
        },
        ...Object.entries(stats.byCategory || {}).map(([category, count]) => ({
          icon: categoryIcons[category as keyof typeof categoryIcons] || (
            <Wrench className="w-5 h-5" />
          ),
          label: category,
          count: count as number,
        })),
      ]
    : [
        {
          icon: <LayoutGrid className="w-5 h-5" />,
          label: "All Services",
          count: 0,
        },
      ];

  useEffect(() => {
    updateParams({
      category: activeCategory === "All Services" ? undefined : activeCategory,
      location: activeLocation === "All Locations" ? undefined : activeLocation,
      search: searchQuery || undefined,
      minRating,
      limit: 50,
    });
  }, [
    activeCategory,
    activeLocation,
    searchQuery,
    activeRating,
    updateParams,
    minRating,
  ]);

  const filtered = apiVendors.map((v) => ({
    id: v.id,
    image:
      v.bannerImage ||
      FallbackImg,
    avatar:
      v.avatarUrl ||
      FallbackImg,
    name: v.name,
    category: v.category || "",
    rating: v.rating,
    jobs: v.jobsCount,
    location: v.location || "",
    // Never invent a price: a vendor who hasn't set one shows as "Contact for
    // pricing" rather than a made-up floor the buyer would be held to.
    price: v.priceLabel || "Contact for pricing",
    priceNum: v.priceNum ?? 0,
    verified: v.verified,
    phone: v.phone || "",
    bio: v.bio || "",
  }));

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar />
<Stage title="Artisan *corner*" body="Plumbers, electricians, builders, cleaners and more."><form
                onSubmit={(e) => e.preventDefault()}
                className="mt-8 bg-white/10 backdrop-blur-md border border-white/15 rounded-[18px] p-3 flex flex-col sm:flex-row gap-3"
              >
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by service, vendor name, or location..."
                    className="w-full h-12 pl-11 pr-4 rounded-full bg-white/10 backdrop-blur-sm border border-white/15 text-white text-sm placeholder:text-white/40 focus:outline-none focus:border-white/30 transition-colors"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowFilters((prev) => !prev)}
                  className={`shrink-0 h-12 px-6 rounded-full backdrop-blur-sm border text-sm font-medium transition-all duration-300 inline-flex items-center gap-2 ${
                    showFilters
                      ? "bg-white text-ink border-white"
                      : "bg-white/10 border-white/15 text-white hover:bg-white/20"
                  }`}
                >
                  <SlidersHorizontal className="w-4 h-4" /> Filters
                </button>
                <button
                  type="submit"
                  className="shrink-0 h-12 px-8 rounded-full bg-white text-ink text-sm font-bold hover:bg-white/90 transition-colors duration-300 inline-flex items-center gap-2 shadow-[0_4px_16px_rgba(0,0,0,0.15)]"
                >
                  <Search className="w-4 h-4" /> Search
                </button>
              </form>{showFilters && (
                <div className="mt-4 bg-white/10 backdrop-blur-md border border-white/15 rounded-[18px] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <div>
                    <label className="text-white/60 text-[11px] font-medium mb-1.5 block">
                      Category
                    </label>
                    <select
                      value={activeCategory}
                      onChange={(e) => setActiveCategory(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-white/10 border border-white/20 text-white text-sm focus:outline-none focus:border-white/40"
                    >
                      {categories.map((cat) => (
                        <option
                          key={cat.label}
                          value={cat.label}
                          className="text-ink"
                        >
                          {cat.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-white/60 text-[11px] font-medium mb-1.5 block">
                      Location
                    </label>
                    <select
                      value={activeLocation}
                      onChange={(e) => setActiveLocation(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-white/10 border border-white/20 text-white text-sm focus:outline-none focus:border-white/40"
                    >
                      {locations.map((loc) => (
                        <option
                          key={loc}
                          value={loc}
                          className="text-ink"
                        >
                          {loc}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-white/60 text-[11px] font-medium mb-1.5 block">
                      Rating
                    </label>
                    <select
                      value={activeRating}
                      onChange={(e) => setActiveRating(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-white/10 border border-white/20 text-white text-sm focus:outline-none focus:border-white/40"
                    >
                      {ratingFilters.map((rf) => (
                        <option
                          key={rf}
                          value={rf}
                          className="text-ink"
                        >
                          {rf}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}</Stage>
      <main className="w-full gutter pt-8 lg:pt-12 pb-16 flex-1">
        <div className="max-w-7xl mx-auto">
          

                    

          {/* ─── Mobile Category Strip ─── */}
          <div className="lg:hidden overflow-x-auto -mx-5 px-5 pb-4 mb-6">
            <div className="flex gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.label}
                  onClick={() => setActiveCategory(cat.label)}
                  className={`shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium border whitespace-nowrap transition-all ${
                    activeCategory === cat.label
                      ? "bg-primary text-white border-primary"
                      : "bg-white text-ink border-line hover:border-primary"
                  }`}
                >
                  {cat.icon}
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* ─── Sidebar + Grid ─── */}
          <div className="flex flex-col lg:flex-row gap-8 mb-10">
            <div className="hidden lg:block lg:w-70 shrink-0 lg:sticky lg:top-[calc(2rem+var(--dl-bar-h))] lg:self-start">
              <div className="bg-tile rounded-[24px] overflow-hidden">
                <div className="px-5 py-4 border-b border-line">
                  <h3 className="font-heading font-bold text-ink text-sm">
                    Services
                  </h3>
                </div>
                <div className="px-3 pt-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-ink-3" />
                    <input
                      type="text"
                      value={categorySearch}
                      onChange={(e) => setCategorySearch(e.target.value)}
                      placeholder="Search services..."
                      className="w-full h-9 pl-9 pr-3 rounded-full bg-white border border-line text-ink text-xs placeholder:text-ink-3 focus:outline-none focus:border-primary transition-colors"
                    />
                  </div>
                </div>
                <div className="p-2 max-h-105 overflow-y-auto">
                  {categories
                    .filter(
                      (cat) =>
                        cat.label === "All Services" ||
                        cat.label
                          .toLowerCase()
                          .includes(categorySearch.toLowerCase()),
                    )
                    .map((cat) => (
                      <button
                        key={cat.label}
                        onClick={() => setActiveCategory(cat.label)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-left transition-all duration-200 ${activeCategory === cat.label ? "bg-primary/10 text-primary" : "text-ink hover:bg-primary-soft"}`}
                      >
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${activeCategory === cat.label ? "bg-primary text-white" : "bg-white border border-line text-ink-2"}`}
                        >
                          {cat.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-heading font-bold text-[14px] leading-tight">
                            {cat.label}
                          </p>
                          <p className="text-ink-2 text-xs mt-0.5">
                            {cat.count} vendors
                          </p>
                        </div>
                        <ChevronDown
                          className={`w-4 h-4 shrink-0 -rotate-90 ${activeCategory === cat.label ? "text-primary" : "text-ink-3"}`}
                        />
                      </button>
                    ))}
                </div>
              </div>

              <div className="mt-5 bg-tile rounded-[24px] overflow-hidden">
                <div className="px-5 py-4 border-b border-line">
                  <h3 className="font-heading font-bold text-ink text-sm">
                    Location
                  </h3>
                </div>
                <div className="p-3 flex flex-wrap gap-2">
                  {locations.map((loc) => (
                    <button
                      key={loc}
                      onClick={() => setActiveLocation(loc)}
                      className={`px-3.5 py-2 rounded-full text-xs font-medium border transition-all duration-200 ${activeLocation === loc ? "bg-primary text-white border-primary" : "bg-white text-ink border-line hover:border-primary hover:text-primary"}`}
                    >
                      {loc === "All Locations" ? "All" : loc}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 bg-tile rounded-[24px] overflow-hidden">
                <div className="px-5 py-4 border-b border-line">
                  <h3 className="font-heading font-bold text-ink text-sm">
                    Rating
                  </h3>
                </div>
                <div className="p-3 flex flex-wrap gap-2">
                  {ratingFilters.map((rf) => (
                    <button
                      key={rf}
                      onClick={() => setActiveRating(rf)}
                      className={`px-3.5 py-2 rounded-full text-xs font-medium border transition-all duration-200 inline-flex items-center gap-1.5 ${activeRating === rf ? "bg-primary text-white border-primary" : "bg-white text-ink border-line hover:border-primary hover:text-primary"}`}
                    >
                      {rf !== "Any Rating" && (
                        <Star
                          className={`w-3 h-3 ${activeRating === rf ? "text-white fill-white" : "text-accent fill-accent"}`}
                        />
                      )}
                      {rf}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 bg-tile rounded-[24px] p-5">
                <h4 className="font-heading font-bold text-ink text-sm mb-3">
                  Artisan Corner Stats
                </h4>
                <div className="flex flex-col gap-3">
                  {[
                    { label: "Total vendors", value: "1,840+" },
                    { label: "Jobs completed", value: "12,500+" },
                    { label: "Avg. response time", value: "< 1hr" },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="flex items-center justify-between"
                    >
                      <span className="text-ink-2 text-xs">
                        {stat.label}
                      </span>
                      <span className="font-heading font-bold text-ink text-sm">
                        {stat.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right - vendor cards */}
            <div className="flex-1">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-6">
                <p className="text-ink-2 text-sm">
                  Showing{" "}
                  <span className="font-bold text-ink">
                    {filtered.length}
                  </span>{" "}
                  vendors in{" "}
                  <span className="font-bold text-ink">
                    {activeCategory === "All Services"
                      ? "All Services"
                      : activeCategory}
                  </span>
                </p>
                <select className="h-9 px-4 rounded-full bg-white border border-line text-ink text-xs focus:outline-none focus:border-primary transition-colors appearance-none pr-8">
                  <option>Top rated</option>
                  <option>Most jobs</option>
                  <option>Price: Low to High</option>
                  <option>Newest</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-7">
                {loading
                  ? // Skeleton loaders
                    Array.from({ length: 6 }).map((_, i) => (
                      <div
                        key={i}
                        className="relative overflow-hidden bg-tile rounded-[24px] animate-pulse"
                      >
                        {/* Banner skeleton */}
                        <div className="h-44 bg-surface-2/50 rounded-t-[20px]" />

                        {/* Card content skeleton */}
                        <div className="relative z-10 px-5 pb-5 pt-4">
                          <div className="flex items-center gap-3 mb-3">
                            {/* Avatar skeleton */}
                            <div className="w-10 h-10 rounded-full bg-surface-2/50 shrink-0" />
                            <div className="flex-1 min-w-0">
                              {/* Name skeleton */}
                              <div className="h-4 bg-surface-2/50 rounded-md mb-2 w-3/4" />
                              {/* Location skeleton */}
                              <div className="h-3 bg-surface-2/50 rounded-md w-1/2" />
                            </div>
                          </div>
                          <div className="h-px bg-surface-2/50 mb-3" />
                          {/* Stats skeleton */}
                          <div className="flex gap-4 mb-3">
                            <div className="h-3 bg-surface-2/50 rounded-md w-12" />
                            <div className="h-3 bg-surface-2/50 rounded-md w-12" />
                          </div>
                          {/* Price skeleton */}
                          <div className="h-4 bg-surface-2/50 rounded-md w-24" />
                        </div>
                      </div>
                    ))
                  : // Real vendor cards
                    filtered.map((vendor) => (
                      <div
                        key={vendor.id}
                        className="group relative overflow-hidden bg-tile rounded-[24px] hover:shadow-[0_8px_32px_rgba(0,0,0,0.12)] hover:-translate-y-1 transition-all duration-300 flex flex-col"
                      >
                        <Link
                          to={`/vendor/${vendor.id}`}
                          className="flex-1 flex flex-col"
                        >
                          <div className="h-44 overflow-hidden rounded-t-[20px] relative">
                            <img
                              src={vendor.image}
                              alt={vendor.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/90 backdrop-blur-sm text-ink text-xs font-medium">
                              {vendor.category}
                            </span>
                            <div className="absolute top-3 right-3 flex items-center gap-2">
                              <BookmarkButton
                                id={vendor.id}
                                type="service"
                                size="sm"
                              />
                              <div className="w-10 h-10 bg-stage rounded-full flex items-center justify-center group-hover:bg-primary transition-colors duration-300">
                                <ArrowUpRight className="w-4 h-4 text-white" />
                              </div>
                            </div>
                          </div>

                          <div className="relative z-10 px-5 pb-5 pt-4">
                            <div className="flex items-center gap-3 mb-3">
                              <img
                                src={vendor.avatar}
                                alt={vendor.name}
                                onError={(e) => { e.currentTarget.src = FallbackImg; }}
                                className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm"
                              />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <h3 className="font-heading font-bold text-ink text-[15px] leading-snug truncate">
                                    {vendor.name}
                                  </h3>
                                  {vendor.verified && (
                                    <CheckCircle className="w-3.5 h-3.5 text-primary shrink-0" />
                                  )}
                                </div>
                                <p className="text-ink-2 text-xs flex items-center gap-1">
                                  <MapPin className="w-3 h-3" />{" "}
                                  {vendor.location}
                                </p>
                              </div>
                            </div>
                            <div className="h-px bg-line mb-3" />
                            <div className="flex items-center justify-between text-xs pr-10">
                              <div className="flex items-center gap-4 text-ink-2">
                                <span className="flex items-center gap-1">
                                  <Star className="w-3.5 h-3.5 text-accent fill-accent" />{" "}
                                  {vendor.rating}
                                </span>
                                <span>{vendor.jobs} jobs</span>
                              </div>
                            </div>
                            <p className="font-heading font-bold text-ink text-sm mt-2.5">
                              {vendor.price}
                            </p>
                          </div>
                        </Link>

                        {/* Book Now button */}
                        <Link
                          to={`/book-service/${vendor.id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="mx-3 mb-3 px-4 py-2.5 rounded-full bg-primary text-white text-sm font-bold hover:bg-stage transition-colors text-center"
                        >
                          Book Now
                        </Link>
                      </div>
                    ))}
              </div>

              {filtered.length === 0 && (
                <div className="text-center py-20">
                  <div className="w-16 h-16 rounded-full bg-primary-soft border border-line flex items-center justify-center mx-auto mb-4">
                    <Wrench className="w-7 h-7 text-ink-3" />
                  </div>
                  <h3 className="font-heading font-bold text-ink text-lg">
                    No vendors found
                  </h3>
                  <p className="text-ink-2 text-sm mt-2">
                    Try adjusting your filters.
                  </p>
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      setActiveCategory("All Services");
                      setActiveLocation("All Locations");
                      setActiveRating("Any Rating");
                    }}
                    className="mt-4 h-10 px-6 rounded-full border border-line bg-white text-ink text-sm font-medium hover:bg-primary hover:text-white hover:border-primary transition-all duration-300"
                  >
                    Clear all filters
                  </button>
                </div>
              )}

              {filtered.length > 0 && (
                <div className="mt-10 text-center">
                  <button className="h-11 px-8 rounded-full bg-white border border-line text-ink text-sm font-medium hover:bg-primary hover:text-white hover:border-primary transition-all duration-300">
                    Load more vendors
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* ─── Trust Banner ─── */}
          <div className="mb-20 bg-tile rounded-[24px] px-8 py-6 flex flex-col sm:flex-row items-center gap-6">
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <Shield className="w-7 h-7 text-primary" />
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h3 className="font-heading font-bold text-ink text-lg">
                Every vendor is KYC-verified
              </h3>
              <p className="text-ink-2 text-sm mt-1">
                Identity-checked, rated, and reviewed. Browse profiles, message
                vendors directly, and book with confidence.
              </p>
            </div>
            <Link
              to="/onboarding"
              className="shrink-0 h-10 px-6 rounded-full bg-primary text-white text-sm font-medium hover:bg-stage transition-colors duration-300 inline-flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" /> Become a vendor
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Services;
