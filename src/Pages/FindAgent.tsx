import { useState, useEffect } from "react";
import {  useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  
  
  ChevronDown,
  Star,
  X,
  CheckCircle,
  Home,
  Users,
  Building2,
  Key,
  CalendarDays,
  ShieldCheck,
  Award,
} from "lucide-react";
import Navbar from "../components/Home/Navbar";
import Footer from "../components/Home/Footer";
import FallbackImg from "../assets/fallback.png";
import { useAgents } from "../api/hooks";
import { Stage, StageSearch } from "../components/ui/stage";

/* ─── Data ─── */

const specialties = [
  { label: "All", icon: <Users className="w-5 h-5" /> },
  { label: "Buy", icon: <Home className="w-5 h-5" /> },
  { label: "Rent", icon: <Key className="w-5 h-5" /> },
  { label: "Shortlet", icon: <CalendarDays className="w-5 h-5" /> },
  { label: "Commercial", icon: <Building2 className="w-5 h-5" /> },
];

const locations = [
  "All Locations",
  "Lekki",
  "Victoria Island",
  "Ikoyi",
  "Banana Island",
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

const FindAgent = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSpecialty, setActiveSpecialty] = useState("All");
  const [activeLocation, setActiveLocation] = useState("All Locations");
  const [activeRating, setActiveRating] = useState("Any Rating");
  const [contactCard, setContactCard] = useState<number | null>(null);
  const [activeSort, setActiveSort] = useState("Top rated");
  const [visibleCount, setVisibleCount] = useState(12);

  const minRating =
    activeRating === "Any Rating"
      ? undefined
      : parseFloat(activeRating.replace("+", ""));
  const { items: apiAgents, updateParams } = useAgents({
    search: searchQuery || undefined,
    specialty: activeSpecialty === "All" ? undefined : activeSpecialty,
    location: activeLocation === "All Locations" ? undefined : activeLocation,
    minRating,
    limit: 50,
  });

  useEffect(() => {
    updateParams({
      search: searchQuery || undefined,
      specialty: activeSpecialty === "All" ? undefined : activeSpecialty,
      location: activeLocation === "All Locations" ? undefined : activeLocation,
      minRating,
      limit: 50,
    });
    setVisibleCount(12);
  }, [
    searchQuery,
    activeSpecialty,
    activeLocation,
    activeRating,
    updateParams,
    minRating,
  ]);

  // Map API shape to what the template uses
  const agents = apiAgents.map((a) => ({
    id: a.id,
    photo: a.avatarUrl || FallbackImg,
    name: a.name,
    agency: a.agency || "",
    location: a.location || "",
    rating: a.rating,
    listings: a.listingsCount,
    soldRented: a.soldRentedCount,
    verified: a.verified,
    phone: a.phone || "",
    specialty: a.specialty,
    bio: a.bio || "",
    yearsExperience: a.yearsExperience,
    email: a.email,
  }));

  const sortedAgents = [...agents].sort((a, b) => {
    if (activeSort === "Most listings") return b.listings - a.listings;
    if (activeSort === "Most deals closed") return b.soldRented - a.soldRented;
    if (activeSort === "Top rated") return b.rating - a.rating;
    return 0; // Newest - keep API order
  });

  const filteredAgents = sortedAgents;
  const visibleAgents = sortedAgents.slice(0, visibleCount);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
<Stage title="Find an agent *you can trust*" body="Look for someone who knows your area, then message them here."><StageSearch value={searchQuery} onChange={setSearchQuery} placeholder="Agent, agency or area" /></Stage>

      <main className="w-full gutter pt-8 lg:pt-12 pb-0">
        <div className="max-w-7xl mx-auto">
                    

                    

          {/* ─── Mobile Specialty Strip ─── */}
          <div className="lg:hidden overflow-x-auto -mx-5 px-5 pb-4 mb-6">
            <div className="flex gap-2">
              {specialties.map((spec) => (
                <button
                  key={spec.label}
                  onClick={() => setActiveSpecialty(spec.label)}
                  className={`shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium border whitespace-nowrap transition-all ${
                    activeSpecialty === spec.label
                      ? "bg-primary text-white border-primary"
                      : "bg-white text-ink border-line hover:border-primary"
                  }`}
                >
                  {spec.icon}
                  {spec.label === "All" ? "All Specialties" : spec.label}
                </button>
              ))}
            </div>
          </div>

          {/* ─── Sidebar + Grid ─── */}
          <div className="flex flex-col lg:flex-row gap-8 mb-10">
            {/* Left - filters */}
            <div className="hidden lg:block lg:w-70 shrink-0 lg:sticky lg:top-[calc(2rem+var(--dl-bar-h))] lg:self-start">
              {/* Specialty filter */}
              <div className="bg-tile rounded-[24px] overflow-hidden">
                <div className="px-5 py-4 border-b border-line">
                  <h3 className="font-heading font-bold text-ink text-sm">
                    Specialty
                  </h3>
                </div>
                <div className="p-2">
                  {specialties.map((spec) => (
                    <button
                      key={spec.label}
                      onClick={() => setActiveSpecialty(spec.label)}
                      className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl text-left transition-all duration-200 ${
                        activeSpecialty === spec.label
                          ? "bg-primary/10 text-primary"
                          : "text-ink hover:bg-primary-soft"
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                          activeSpecialty === spec.label
                            ? "bg-primary text-white"
                            : "bg-white border border-line text-ink-2"
                        }`}
                      >
                        {spec.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-heading font-bold text-[14px] leading-tight">
                          {spec.label === "All"
                            ? "All Specialties"
                            : spec.label}
                        </p>
                        <p className="text-ink-2 text-xs mt-0.5">
                          {
                            agents.filter(
                              (a) =>
                                spec.label === "All" ||
                                a.specialty.includes(spec.label),
                            ).length
                          }{" "}
                          agents
                        </p>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 -rotate-90 ${
                          activeSpecialty === spec.label
                            ? "text-primary"
                            : "text-ink-3"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Location filter */}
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
                      className={`px-3.5 py-2 rounded-full text-xs font-medium border transition-all duration-200 ${
                        activeLocation === loc
                          ? "bg-primary text-white border-primary"
                          : "bg-white text-ink border-line hover:border-primary hover:text-primary"
                      }`}
                    >
                      {loc === "All Locations" ? "All" : loc}
                    </button>
                  ))}
                </div>
              </div>

              {/* Rating filter */}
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
                      className={`px-3.5 py-2 rounded-full text-xs font-medium border transition-all duration-200 inline-flex items-center gap-1.5 ${
                        activeRating === rf
                          ? "bg-primary text-white border-primary"
                          : "bg-white text-ink border-line hover:border-primary hover:text-primary"
                      }`}
                    >
                      {rf !== "Any Rating" && (
                        <Star
                          className={`w-3 h-3 ${
                            activeRating === rf
                              ? "text-white fill-white"
                              : "text-accent fill-accent"
                          }`}
                        />
                      )}
                      {rf}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick stats */}
              
            </div>

            {/* Right - agent cards */}
            <div className="flex-1">
              {/* Results header */}
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-6">
                <p className="text-ink-2 text-sm">
                  Showing{" "}
                  <span className="font-bold text-ink">
                    {filteredAgents.length}
                  </span>{" "}
                  agents in{" "}
                  <span className="font-bold text-ink">
                    {activeLocation === "All Locations"
                      ? "All Locations"
                      : activeLocation}
                  </span>
                </p>
                <select
                  value={activeSort}
                  onChange={(e) => {
                    setActiveSort(e.target.value);
                    setVisibleCount(12);
                  }}
                  className="h-9 px-4 rounded-full bg-white border border-line text-ink text-xs focus:outline-none focus:border-primary transition-colors appearance-none pr-8"
                >
                  <option>Top rated</option>
                  <option>Most listings</option>
                  <option>Most deals closed</option>
                  <option>Newest</option>
                </select>
              </div>

              {/* Agent grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-7">
                {visibleAgents.map((agent, i) => (
                  <div
                    key={i}
                    onClick={() => setContactCard(contactCard === i ? null : i)}
                    className="group relative overflow-hidden bg-tile rounded-[24px] hover:shadow-[0_8px_32px_rgba(0,0,0,0.12)] hover:-translate-y-1 transition-all duration-300 cursor-pointer"
                  >
                    {/* Photo */}
                    <div className="h-52 overflow-hidden relative">
                      <img
                        src={agent.photo}
                        alt={agent.name}
                        onError={(e) => { e.currentTarget.src = FallbackImg; }}
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      />
                      {/* Verified badge */}
                      {agent.verified && (
                        <span className="absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 backdrop-blur-sm text-primary text-xs font-medium">
                          <CheckCircle className="w-3.5 h-3.5" />
                          KYC Verified
                        </span>
                      )}
                      {/* Specialty badge and arrow */}
                      <div className="absolute top-3 right-3 flex items-center gap-2">
                        {agent.specialty.length > 0 && (<span className="px-2.5 py-1 rounded-full bg-primary/90 backdrop-blur-sm text-white text-xs font-medium max-w-40 truncate">
                          {agent.specialty.join(" · ")}
                        </span>)}
                        <div className="w-10 h-10 bg-stage rounded-full flex items-center justify-center group-hover:bg-primary transition-colors duration-300">
                          <ArrowUpRight className="w-4 h-4 text-white" />
                        </div>
                      </div>
                    </div>

                    {/* Glass content panel */}
                    <div className="relative z-10 px-5 pb-5 pt-4">
                      <h3 className="font-heading font-bold text-ink text-[16px] leading-snug">
                        {agent.name}
                      </h3>
                      <p className="text-ink-2 text-xs mt-0.5 truncate">
                        {agent.agency} · {agent.location}
                      </p>

                      <div className="h-px bg-line mt-3 mb-3" />

                      <div className="flex items-center justify-between text-xs pr-8">
                        <div className="flex items-center gap-4 text-ink-2">
                          {/* Rating hidden until platform has enough reviews
                          <span className="flex items-center gap-1">
                            <Star className="w-3.5 h-3.5 text-accent fill-accent" />
                            {agent.rating}
                          </span>
                          */}
                          <span className="flex items-center gap-1">
                            <Home className="w-3.5 h-3.5" />
                            {agent.listings} active
                          </span>
                          <span>{agent.soldRented} closed</span>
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
                          {/* Close */}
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

                          {/* Agent name */}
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
                            <p className="text-white/60 text-xs">
                              Contact Agent
                            </p>
                            <p className="font-heading font-bold text-white text-base mt-1">
                              {agent.name}
                            </p>
                          </motion.div>

                          {/* View profile button */}
                          <motion.button
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              delay: 0.4,
                              duration: 0.35,
                              ease: [0.23, 1, 0.32, 1],
                            }}
                            onClick={() => navigate(`/agent/${agent.id}`)}
                            className="mt-1 h-10 px-6 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-white text-sm font-medium hover:bg-white hover:text-ink transition-all duration-300 inline-flex items-center gap-2"
                          >
                            <ArrowUpRight className="w-4 h-4" />
                            View profile
                          </motion.button>

                          {/* Agency name */}
                          <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.5, duration: 0.3 }}
                            className="text-white/40 text-xs text-center px-6 mt-1 truncate max-w-full"
                          >
                            {agent.agency} · {agent.location}
                          </motion.p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>

              {/* Empty state */}
              {filteredAgents.length === 0 && (
                <div className="text-center py-20">
                  <div className="w-16 h-16 rounded-full bg-primary-soft border border-line flex items-center justify-center mx-auto mb-4">
                    <Users className="w-7 h-7 text-ink-3" />
                  </div>
                  <h3 className="font-heading font-bold text-ink text-lg">
                    No agents found
                  </h3>
                  <p className="text-ink-2 text-sm mt-2 max-w-sm mx-auto">
                    Try adjusting your filters or search query to find more
                    agents in your area.
                  </p>
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      setActiveSpecialty("All");
                      setActiveLocation("All Locations");
                      setActiveRating("Any Rating");
                    }}
                    className="mt-4 h-10 px-6 rounded-full border border-line bg-white text-ink text-sm font-medium hover:bg-primary hover:text-white hover:border-primary transition-all duration-300"
                  >
                    Clear all filters
                  </button>
                </div>
              )}

              {/* Load more */}
              {visibleCount < filteredAgents.length && (
                <div className="mt-10 text-center">
                  <button
                    onClick={() => setVisibleCount((c) => c + 12)}
                    className="h-11 px-8 rounded-full bg-white border border-line text-ink text-sm font-medium hover:bg-primary hover:text-white hover:border-primary transition-all duration-300"
                  >
                    Load more agents ({filteredAgents.length - visibleCount}{" "}
                    remaining)
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* ─── Trust banner ─── */}
          <div className="mb-20 bg-tile rounded-[24px] px-8 py-6 flex flex-col sm:flex-row items-center gap-6">
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-7 h-7 text-primary" />
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h3 className="font-heading font-bold text-ink text-lg">
                All agents are KYC-verified
              </h3>
              <p className="text-ink-2 text-sm mt-1">
                Every agent on PropertyLoop passes identity verification via
                Smile Identity before they can list properties. This is how we
                keep listings trustworthy and protect buyers and tenants.
              </p>
            </div>
            <a
              href="/onboarding"
              className="shrink-0 h-10 px-6 rounded-full bg-primary text-white text-sm font-medium hover:bg-stage transition-colors duration-300 inline-flex items-center gap-2"
            >
              <Award className="w-4 h-4" />
              Become an agent
            </a>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default FindAgent;
