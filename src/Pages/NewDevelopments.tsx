import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  ArrowRight,
  Search,
  
  MapPin,
  ChevronDown,
  Phone,
  X,
  ShieldCheck,
  Building2,
  Home,
  Layers,
  Fence,
  LayoutGrid,
  Calendar,
  Users,
  Landmark,
  ClipboardCheck,
  TrendingUp,
  KeyRound,
} from "lucide-react";
import Navbar from "../components/Home/Navbar";
import Footer from "../components/Home/Footer";
import { handleBannerError } from "../lib/bannerFallback";
import { formatTel } from "../lib/phone";
import { Stage, StageSearch } from "../components/ui/stage";

/* ─── Data ─── */

interface Development {
  image: string;
  title: string;
  developer: string;
  address: string;
  priceFrom: string;
  totalUnits: number;
  soldPercentage: number;
  completionDate: string;
  type: string;
  status: "Pre-Launch" | "Selling" | "Almost Sold Out";
}

const categories = [
  { icon: <Home className="w-5 h-5" />, label: "Estate" },
  {
    icon: <Building2 className="w-5 h-5" />,
    label: "Apartment Complex",  },
  { icon: <Layers className="w-5 h-5" />, label: "Mixed-Use" },
  {
    icon: <Fence className="w-5 h-5" />,
    label: "Gated Community",  },
  {
    icon: <LayoutGrid className="w-5 h-5" />,
    label: "All Developments",  },
];

const developments: Development[] = [];

const steps = [
  {
    icon: <Search className="w-6 h-6" />,
    title: "Browse Developments",
    description:
      "Explore verified new builds and off-plan properties from trusted developers across Lagos.",
  },
  {
    icon: <ClipboardCheck className="w-6 h-6" />,
    title: "Reserve Your Unit",
    description:
      "Express interest with the developer's verified agent and lock in your preferred unit.",
  },
  {
    icon: <TrendingUp className="w-6 h-6" />,
    title: "Track Progress",
    description:
      "Get regular construction updates, photos, and milestone notifications from your developer.",
  },
  {
    icon: <KeyRound className="w-6 h-6" />,
    title: "Complete Purchase",
    description:
      "Sign your agreement via DocuSeal, complete payment, and collect your keys on handover day.",
  },
];

const statusColors = {
  "Pre-Launch": { bg: "bg-blue-500/90", text: "text-white" },
  Selling: { bg: "bg-primary/90", text: "text-white" },
  "Almost Sold Out": { bg: "bg-accent/90", text: "text-white" },
};

/* ─── Component ─── */

const NewDevelopments = () => {
  const [activeCategory, setActiveCategory] = useState("All Developments");
  const [activeStatus, setActiveStatus] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [contactCard, setContactCard] = useState<number | null>(null);

  const getFiltered = () => {
    return developments.filter((d) => {
      const matchesCategory =
        activeCategory === "All Developments" || d.type === activeCategory;
      const matchesStatus = activeStatus === "All" || d.status === activeStatus;
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        d.title.toLowerCase().includes(q) ||
        d.address.toLowerCase().includes(q) ||
        d.developer.toLowerCase().includes(q);
      return matchesCategory && matchesStatus && matchesSearch;
    });
  };

  const filtered = getFiltered();

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
<Stage title="New *developments*" body="Off-plan homes and new estates. Message the listing agent about the units left."><StageSearch value={searchQuery} onChange={setSearchQuery} placeholder="Development, area or developer" /></Stage>

      <main className="w-full gutter pt-8 lg:pt-12 pb-0">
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
            {/* Left - sidebar */}
            {developments.length > 0 && (<div className="hidden lg:block lg:w-70 shrink-0 lg:sticky lg:top-[calc(2rem+var(--dl-bar-h))] lg:self-start">
              {/* Categories */}
              <div className="bg-tile rounded-[24px] overflow-hidden">
                <div className="px-5 py-4 border-b border-line">
                  <h3 className="font-heading font-bold text-ink text-sm">
                    Categories
                  </h3>
                </div>
                <div className="p-2">
                  {categories.map((cat) => (
                    <button
                      key={cat.label}
                      onClick={() => setActiveCategory(cat.label)}
                      className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl text-left transition-all duration-200 ${
                        activeCategory === cat.label
                          ? "bg-primary/10 text-primary"
                          : "text-ink hover:bg-primary-soft"
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                          activeCategory === cat.label
                            ? "bg-primary text-white"
                            : "bg-white border border-line text-ink-2"
                        }`}
                      >
                        {cat.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-heading font-bold text-[14px] leading-tight">
                          {cat.label}
                        </p>
                        
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 -rotate-90 ${
                          activeCategory === cat.label
                            ? "text-primary"
                            : "text-ink-3"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick stats */}
              

              {/* Status filter */}
              <div className="mt-5 bg-tile rounded-[24px] p-5">
                <h4 className="font-heading font-bold text-ink text-sm mb-3">
                  Status
                </h4>
                <div className="flex flex-wrap gap-2">
                  {["All", "Pre-Launch", "Selling", "Almost Sold Out"].map(
                    (s) => (
                      <button
                        key={s}
                        onClick={() => setActiveStatus(s)}
                        className={`px-3.5 py-2 rounded-full text-xs font-medium border transition-all duration-200 ${
                          activeStatus === s
                            ? "bg-primary text-white border-primary"
                            : "bg-white text-ink border-line hover:border-primary hover:text-primary"
                        }`}
                      >
                        {s}
                      </button>
                    ),
                  )}
                </div>
              </div>
            </div>)}

            {/* Right - development cards */}
            <div className="flex-1">
              {/* Results header */}
              {developments.length > 0 && (<div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-6">
                <p className="text-ink-2 text-sm">
                  Showing{" "}
                  <span className="font-bold text-ink">
                    {filtered.length}
                  </span>{" "}
                  developments
                </p>
                <select className="h-9 px-4 rounded-full bg-white border border-line text-ink text-xs focus:outline-none focus:border-primary transition-colors appearance-none pr-8">
                  <option>Newest first</option>
                  <option>Price: Low to High</option>
                  <option>Price: High to Low</option>
                  <option>Most sold</option>
                </select>
              </div>)}

              {/* Cards grid */}
              {filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 text-center rounded-[28px] bg-tile">
                  <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <Building2 className="w-8 h-8 text-primary/50" />
                  </div>
                  <h3 className="font-heading font-bold text-ink text-lg">
                    No new developments yet
                  </h3>
                  <p className="text-ink-2 text-sm mt-2 max-w-sm">
                    Off-plan homes and new estates will show here once an agent lists one.
                  </p>
                  <Link to="/contact" className="mt-6 inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm font-bold text-white transition-colors hover:bg-primary-press">Tell us what you want</Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-7">
                  {filtered.map((dev, i) => (
                  <div
                    key={i}
                    onClick={() => setContactCard(contactCard === i ? null : i)}
                    className="group relative overflow-hidden bg-tile rounded-[24px] hover:shadow-[0_8px_32px_rgba(0,0,0,0.12)] hover:-translate-y-1 transition-all duration-300 cursor-pointer"
                  >
                    {/* Image */}
                    <div className="h-48 overflow-hidden relative">
                      <img
                        src={dev.image}
                        alt={dev.title}
                        onError={handleBannerError}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      {/* Status badge */}
                      <span
                        className={`absolute top-3 left-3 px-2.5 py-1 rounded-full backdrop-blur-sm text-xs font-medium ${statusColors[dev.status].bg} ${statusColors[dev.status].text}`}
                      >
                        {dev.status}
                      </span>
                      {/* Status badge and arrow */}
                      <div className="absolute top-3 right-3 flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-full bg-primary/90 backdrop-blur-sm text-white text-xs font-medium">
                          {dev.totalUnits} Units
                        </span>
                        <div className="w-10 h-10 bg-stage rounded-full flex items-center justify-center group-hover:bg-primary transition-colors duration-300">
                          <ArrowUpRight className="w-4 h-4 text-white" />
                        </div>
                      </div>
                    </div>

                    {/* Glass content */}
                    <div className="relative z-10 px-5 pb-5 pt-4">
                      <p className="font-heading font-bold text-ink text-[18px]">
                        From {dev.priceFrom}
                      </p>
                      <h3 className="font-heading font-bold text-ink text-[15px] leading-snug mt-1 truncate">
                        {dev.title}
                      </h3>
                      <p className="text-ink-2 text-xs mt-0.5 flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {dev.address}
                      </p>

                      <div className="h-px bg-line mt-3 mb-3" />

                      {/* Stats row */}
                      <div className="flex items-center gap-4 text-ink-2 text-xs pr-10">
                        <span className="flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5" />
                          {dev.totalUnits} units
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          {dev.completionDate}
                        </span>
                      </div>

                      {/* Progress bar */}
                      <div className="mt-3">
                        <div className="flex items-center justify-between text-[11px] mb-1.5">
                          <span className="text-ink-2">
                            {dev.soldPercentage}% sold
                          </span>
                          <span className="text-ink-3">
                            {Math.round(
                              dev.totalUnits * (1 - dev.soldPercentage / 100),
                            )}{" "}
                            remaining
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-line overflow-hidden">
                          <div
                            className="h-full rounded-full bg-primary transition-all"
                            style={{ width: `${dev.soldPercentage}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Contact overlay */}
                    <AnimatePresence>
                      {contactCard === i && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.25 }}
                          className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-4 bg-stage/80 backdrop-blur-md rounded-[24px]"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <motion.button
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{
                              delay: 0.15,
                              duration: 0.3,
                              ease: [0.23, 1, 0.32, 1],
                            }}
                            onClick={() => setContactCard(null)}
                            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/25 transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </motion.button>

                          <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              delay: 0.1,
                              duration: 0.35,
                              ease: [0.23, 1, 0.32, 1],
                            }}
                            className="text-center"
                          >
                            <p className="text-white/60 text-xs">Developer</p>
                            <p className="font-heading font-bold text-white text-base mt-1">
                              {dev.developer}
                            </p>
                          </motion.div>

                          <div className="flex gap-4">
                            <motion.a
                              initial={{ opacity: 0, scale: 0.5, y: 20 }}
                              animate={{ opacity: 1, scale: 1, y: 0 }}
                              transition={{
                                delay: 0.2,
                                duration: 0.4,
                                ease: [0.23, 1, 0.32, 1],
                              }}
                              href={formatTel("+2341234567890")}
                              className="flex flex-col items-center gap-2"
                            >
                              <div className="w-14 h-14 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-ink transition-all duration-300">
                                <Phone className="w-6 h-6" />
                              </div>
                              <span className="text-white/70 text-xs">
                                Call
                              </span>
                            </motion.a>
                          </div>

                          <motion.button
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              delay: 0.4,
                              duration: 0.35,
                              ease: [0.23, 1, 0.32, 1],
                            }}
                            className="mt-1 h-10 px-6 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-white text-sm font-medium hover:bg-white hover:text-ink transition-all duration-300 inline-flex items-center gap-2"
                          >
                            <ArrowUpRight className="w-4 h-4" />
                            View development
                          </motion.button>

                          <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.5, duration: 0.3 }}
                            className="text-white/40 text-xs text-center px-6 mt-1 truncate max-w-full"
                          >
                            {dev.title} · {dev.totalUnits} units from{" "}
                            {dev.priceFrom}
                          </motion.p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  ))}
                </div>
              )}

              {/* Load more */}
              
            </div>
          </div>

          {/* ─── How It Works ─── */}
          <section className="mb-20">
            <div className="text-center mb-10">
              <h2 className="font-display text-[1.5rem] sm:text-[2rem] lg:text-[2.5rem] leading-[1.1] text-ink tracking-tight">
                Buying <em className="text-primary">Off-Plan</em>
              </h2>
              <p className="text-ink-2 text-sm mt-3 max-w-md mx-auto">
                A simple, secure process from browsing to key handover
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {steps.map((step, i) => (
                <div
                  key={i}
                  className="group relative overflow-hidden bg-tile rounded-[24px] hover:shadow-[0_8px_32px_rgba(0,0,0,0.12)] hover:-translate-y-1 transition-all duration-300 p-6"
                >
                  <div className="w-16 h-16 bg-primary/10 rounded-full absolute -right-3 -top-3">
                    <span className="absolute bottom-4 left-5 font-heading font-bold text-primary text-lg">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="relative z-10">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-4">
                      {step.icon}
                    </div>
                    <h3 className="font-heading font-bold text-ink text-lg mb-2">
                      {step.title}
                    </h3>
                    <p className="text-ink-2 text-sm leading-relaxed">
                      {step.description}
                    </p>
                  </div>

                  {i < 3 && (
                    <ArrowRight className="hidden lg:block absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 w-5 h-5 text-line z-20" />
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* ─── Trust banner ─── */}
          <div className="mb-20 bg-tile rounded-[24px] px-8 py-6 flex flex-col sm:flex-row items-center gap-6">
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-7 h-7 text-primary" />
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h3 className="font-heading font-bold text-ink text-lg">
                All developers are verified
              </h3>
              <p className="text-ink-2 text-sm mt-1">
                Every developer on PropertyLoop is KYC-verified and their
                projects are reviewed before listing. Connect with confidence.
              </p>
            </div>
            <Link
              to="/onboarding"
              className="shrink-0 h-10 px-6 rounded-full bg-primary text-white text-sm font-medium hover:bg-stage transition-colors duration-300 inline-flex items-center gap-2"
            >
              <Landmark className="w-4 h-4" />
              List a development
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default NewDevelopments;
