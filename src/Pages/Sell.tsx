import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import agentsService from "../api/services/agents";
import type { AgentPublic } from "../api/types";
import Seo from "../components/Seo";
import {
  ArrowUpRight,
  ArrowRight,
  UserCheck,
  ClipboardCheck,
  MessageSquare,
  Handshake,
  ShieldCheck,
  TrendingUp,
  Lock,
  FileSignature,
  BarChart3,
  BookOpen,
  CheckCircle,
  Home,
  
} from "lucide-react";
import Navbar from "../components/Home/Navbar";
import Footer from "../components/Home/Footer";
import { Stage } from "../components/ui/stage";

/* ─── Data ─── */

const steps = [
  {
    icon: <UserCheck className="w-6 h-6" />,
    title: "Connect With an Agent",
    description:
      "Tell us about your property and we'll match you with the best local KYC-verified agent.",
  },
  {
    icon: <ClipboardCheck className="w-6 h-6" />,
    title: "Agent Lists Your Property",
    description:
      "Your agent handles photos, pricing strategy, and creates a professional listing on the platform.",
  },
  {
    icon: <MessageSquare className="w-6 h-6" />,
    title: "Receive & Manage Offers",
    description:
      "All offers come through the platform with full transparency and built-in negotiation tools.",
  },
  {
    icon: <Handshake className="w-6 h-6" />,
    title: "Close the Deal",
    description:
      "Receive offers, message buyers directly, and coordinate handover with your verified agent.",
  },
];

const benefits = [
  {
    icon: <ShieldCheck className="w-5 h-5" />,
    image:
      "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600&h=400&fit=crop",
    title: "KYC-Verified Agents",
    description:
      "Every agent passes identity verification. Your property is represented by professionals you can trust.",
  },
  {
    icon: <TrendingUp className="w-5 h-5" />,
    image:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=400&fit=crop",
    title: "Full Price History",
    description:
      "Transparent pricing with complete history. No hidden inflation - buyers see the truth.",
  },
  {
    icon: <Lock className="w-5 h-5" />,
    image:
      "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=600&h=400&fit=crop",
    title: "Verified Buyers",
    description:
      "Every PropertyLoop user is identity-verified, so the offers you receive come from real people you can trust.",
  },
  {
    icon: <FileSignature className="w-5 h-5" />,
    image:
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600&h=400&fit=crop",
    title: "Digital E-Signing",
    description:
      "Sign sale agreements digitally via DocuSeal. No printing, no scanning, no delays.",
  },
  {
    icon: <BarChart3 className="w-5 h-5" />,
    image:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&h=400&fit=crop",
    title: "Per-Listing Analytics",
    description:
      "See exactly how your listing performs - views, enquiries, and offer activity in real time.",
  },
  {
    icon: <BookOpen className="w-5 h-5" />,
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&h=400&fit=crop",
    title: "Property Logbook",
    description:
      "Every maintenance record builds your property's verifiable history, increasing its value.",
  },
];

const faqs = [
  {
    q: "Can I list my property myself?",
    a: "No. PropertyLoop uses an Agent-First Model. All listings are managed by KYC-verified agents to ensure quality and trust.",
  },
  {
    q: "How much does it cost to sell?",
    a: "Listing on PropertyLoop is free for sellers. Your agent may charge a commission, which is agreed before listing.",
  },
  {
    q: "How are agents verified?",
    a: "Every agent goes through KYC verification via Smile Identity or Dojah before they can list properties on the platform.",
  },
  {
    q: "How long does it take to sell?",
    a: "It depends on the property, the area and the price. Your agent can tell you what similar homes nearby have done.",
  },
  {
    q: "How do I screen buyers?",
    a: "Every PropertyLoop user is identity-verified. You'll see who you're talking to and can review their profile before accepting an offer.",
  },
  {
    q: "What if I'm not happy with my agent?",
    a: "You can request a new agent at any time. We'll reassign your property to another verified professional.",
  },
];


/* ─── Component ─── */

const Sell = () => {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const [submitted, setSubmitted] = useState(false);

  const [agents, setAgents] = useState<AgentPublic[]>([]);
  const [agentsLoading, setAgentsLoading] = useState(true);

  // ─── Free property valuation form ─────────────────────────────────────
  const [valuation, setValuation] = useState({
    address: "",
    propertyType: "",
    beds: "",
    baths: "",
    estimatedValue: "",
    fullName: "",
    phone: "",
    email: "",
  });
  const [valError, setValError] = useState<string | null>(null);
  const [valSubmitting, setValSubmitting] = useState(false);

  const setVal = <K extends keyof typeof valuation>(k: K, v: string) => {
    setValuation((prev) => ({ ...prev, [k]: v }));
    if (valError) setValError(null);
  };

  const submitValuation = async () => {
    const v = valuation;
    if (!v.address.trim()) return setValError("Property address is required.");
    if (!v.fullName.trim()) return setValError("Your name is required.");
    if (!v.phone.trim()) return setValError("Phone number is required.");
    if (!v.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email))
      return setValError("Enter a valid email address.");

    setValError(null);
    setValSubmitting(true);
    try {
      const valuationsService = (await import("../api/services/valuations"))
        .default;
      await valuationsService.submit({
        address: v.address.trim(),
        propertyType: v.propertyType || undefined,
        beds: v.beds ? Number(v.beds) : undefined,
        baths: v.baths ? Number(v.baths) : undefined,
        estimatedValue: v.estimatedValue.trim() || undefined,
        fullName: v.fullName.trim(),
        phone: v.phone.trim(),
        email: v.email.trim(),
      });
      setSubmitted(true);
      setValuation({
        address: "",
        propertyType: "",
        beds: "",
        baths: "",
        estimatedValue: "",
        fullName: "",
        phone: "",
        email: "",
      });
    } catch (err: any) {
      setValError(
        err?.response?.data?.message ??
          "We couldn't send your request. Please try again.",
      );
    } finally {
      setValSubmitting(false);
    }
  };

  useEffect(() => {
    let active = true;
    agentsService
      .list({ sort: "top_rated", limit: 6 })
      .then((res) => {
        if (active) setAgents(res.items);
      })
      .catch(() => {
        if (active) setAgents([]);
      })
      .finally(() => {
        if (active) setAgentsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <Seo
        title="Sell Your Property in Nigeria"
        description="List your property on PropertyLoop and reach thousands of buyers. Pair with a verified agent or list it yourself - secure escrow on every deal."
        path="/sell"
        keywords="sell property Nigeria, list property Lagos, real estate listing, find an agent Nigeria, PropertyLoop sell"
      />
      <Navbar />
<Stage title="Sell your property *with an agent*" body="Tell us about the home. An agent handles the listing, the viewings and the offers."><div className="flex flex-wrap items-center gap-3 mt-8">
                <a
                  href="#valuation"
                  className="inline-flex items-center gap-2 h-12 px-8 rounded-full bg-white text-ink text-sm font-bold hover:bg-white/90 transition-colors duration-300 shadow-[0_4px_16px_rgba(0,0,0,0.15)]"
                >
                  Connect with an agent
                  <ArrowRight className="w-4 h-4" />
                </a>
                {isLoggedIn && (
                  <a
                    href={`https://wa.me/2347053053040?text=${encodeURIComponent("Hi, I'm a registered buyer on PropertyLoop and I'd like to list a property. Can we discuss?")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 h-12 px-8 rounded-full bg-[#25D366] text-white text-sm font-bold hover:bg-[#1ebe5d] transition-colors duration-300 shadow-[0_4px_16px_rgba(37,211,102,0.3)]"
                  >
                    <MessageSquare className="w-4 h-4" />
                    Have a property? Chat us on WhatsApp
                  </a>
                )}
              </div></Stage>

      <main className="w-full gutter pt-8 lg:pt-12 pb-0">
        <div className="max-w-7xl mx-auto">
                    

                    

          {/* ─── 2. How It Works ─── */}
          <section className="mb-20">
            <div className="text-center mb-10">
              <h2 className="font-display text-[1.5rem] sm:text-[2rem] lg:text-[2.5rem] leading-[1.1] text-ink tracking-tight">
                How Selling <em className="text-primary">Works</em>
              </h2>
              <p className="text-ink-2 text-sm mt-3 max-w-md mx-auto">
                From first contact to signed contract - in four steps
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {steps.map((step, i) => (
                <div
                  key={i}
                  className="group relative overflow-hidden bg-tile rounded-[24px] hover:shadow-[0_8px_32px_rgba(0,0,0,0.12)] hover:-translate-y-1 transition-all duration-300 p-6"
                >
                  {/* Clipped number circle */}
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

          {/* ─── 3. Why Sell With Us ─── */}
          <section className="mb-20">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
              <div>
                <h2 className="font-display text-[1.5rem] sm:text-[2rem] lg:text-[2.5rem] leading-[1.1] text-ink tracking-tight">
                  Why Sell <em className="text-primary">With Us</em>
                </h2>
                <p className="text-ink-2 text-sm leading-relaxed mt-3 max-w-lg">
                  Every tool a seller needs - verified agents, verified buyers,
                  transparent pricing, and direct messaging.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {benefits.map((benefit, i) => (
                <div
                  key={i}
                  className="group relative overflow-hidden bg-tile rounded-[24px] hover:shadow-[0_8px_32px_rgba(0,0,0,0.12)] hover:-translate-y-1 transition-all duration-300"
                >
                  {/* Image */}
                  <div className="h-44 overflow-hidden rounded-t-[20px]">
                    <img
                      src={benefit.image}
                      alt={benefit.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  {/* Glass content panel */}
                  <div className="relative z-10 px-5 pb-5 pt-4">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                        {benefit.icon}
                      </div>
                      <h3 className="font-heading font-bold text-ink text-[15px] leading-snug">
                        {benefit.title}
                      </h3>
                    </div>
                    <p className="text-ink-2 text-[13px] leading-relaxed">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ─── 4. Featured Agents ─── */}
          <section className="mb-20">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
              <div>
                <h2 className="font-display text-[1.5rem] sm:text-[2rem] lg:text-[2.5rem] leading-[1.1] text-ink tracking-tight">
                  Find Your <em className="text-primary">Selling Agent</em>
                </h2>
                <p className="text-ink-2 text-sm leading-relaxed mt-3 max-w-lg">
                  Every agent is KYC-verified. Choose the right professional to
                  represent your property and close the deal.
                </p>
              </div>
              <Link
                to="/find-agent"
                className="shrink-0 h-10 px-6 rounded-full border border-line bg-white text-ink text-sm font-medium hover:bg-primary hover:text-white hover:border-primary transition-all duration-300 inline-flex items-center"
              >
                View all agents
              </Link>
            </div>

            {agentsLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="bg-tile rounded-[24px] overflow-hidden animate-pulse"
                  >
                    <div className="h-52 bg-line" />
                    <div className="relative z-10 px-5 pb-5 pt-4">
                      <div className="h-5 w-2/3 bg-line rounded-full" />
                      <div className="h-3 w-1/2 bg-line rounded-full mt-2" />
                      <div className="h-px bg-line mt-3 mb-3" />
                      <div className="flex gap-3">
                        <div className="h-3 w-10 bg-line rounded-full" />
                        <div className="h-3 w-14 bg-line rounded-full" />
                        <div className="h-3 w-12 bg-line rounded-full" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : agents.length === 0 ? (
              <div className="bg-tile rounded-[24px] p-12 text-center">
                <p className="text-ink-2 text-sm">
                  No verified agents are listed yet. Check back soon, or submit
                  a valuation request and we'll match you to one.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {agents.map((agent) => (
                  <Link
                    key={agent.id}
                    to={`/agent/${agent.id}`}
                    onClick={(e) => {
                      if (!isLoggedIn) {
                        e.preventDefault();
                        navigate("/onboarding");
                      }
                    }}
                    className="group relative overflow-hidden bg-tile rounded-[24px] hover:shadow-[0_8px_32px_rgba(0,0,0,0.12)] hover:-translate-y-1 transition-all duration-300 cursor-pointer"
                  >
                    {/* Photo */}
                    <div className="h-52 overflow-hidden relative bg-primary-soft">
                      {agent.avatarUrl ? (
                        <img
                          src={agent.avatarUrl}
                          alt={agent.name}
                          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <UserCheck className="w-12 h-12 text-ink-3" />
                        </div>
                      )}
                      {agent.verified && (
                        <span className="absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 backdrop-blur-sm text-primary text-xs font-medium">
                          <CheckCircle className="w-3.5 h-3.5" />
                          KYC Verified
                        </span>
                      )}
                      <div className="absolute top-3 right-3 w-10 h-10 bg-stage rounded-full flex items-center justify-center group-hover:bg-primary transition-colors duration-300">
                        <ArrowUpRight className="w-4 h-4 text-white" />
                      </div>
                    </div>

                    {/* Glass content panel */}
                    <div className="relative z-10 px-5 pb-5 pt-4">
                      <h3 className="font-heading font-bold text-ink text-[16px] leading-snug truncate">
                        {agent.name}
                      </h3>
                      <p className="text-ink-2 text-xs mt-0.5 truncate">
                        {[agent.agency, agent.location]
                          .filter(Boolean)
                          .join(" · ") || "Verified agent"}
                      </p>

                      <div className="h-px bg-line mt-3 mb-3" />

                      <div className="flex items-center gap-4 text-ink-2 text-xs pr-8">
                        {/* Rating hidden until platform has enough reviews
                        <span className="flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 text-accent fill-accent" />
                          {agent.rating ? agent.rating.toFixed(1) : "-"}
                        </span>
                        */}
                        <span className="flex items-center gap-1">
                          <Home className="w-3.5 h-3.5" />
                          {agent.listingsCount} active
                        </span>
                        <span>{agent.soldRentedCount} closed</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* ─── 5. Already a buyer? List via WhatsApp ─── */}
          {isLoggedIn && (
            <section className="mb-12">
              <a
                href={`https://wa.me/2347053053040?text=${encodeURIComponent("Hi, I'm a registered buyer on PropertyLoop and I'd like to list a property. Can we discuss?")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col sm:flex-row items-center gap-5 bg-tile rounded-[28px] p-6 sm:p-8 hover:shadow-[0_8px_32px_rgba(0,0,0,0.1)] hover:-translate-y-0.5 transition-all duration-300"
              >
                <div className="w-14 h-14 shrink-0 rounded-full bg-[#25D366]/10 flex items-center justify-center text-[#25D366]">
                  <MessageSquare className="w-7 h-7" />
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <p className="font-heading font-bold text-ink text-lg">
                    Already registered as a buyer?
                  </p>
                  <p className="text-ink-2 text-sm mt-1">
                    If you have a property you'd like to list, chat with us directly on WhatsApp and we'll take it from there.
                  </p>
                </div>
                <span className="shrink-0 h-11 px-6 rounded-full bg-[#25D366] text-white text-sm font-bold flex items-center gap-2 group-hover:bg-[#1ebe5d] transition-colors">
                  <MessageSquare className="w-4 h-4" />
                  Chat on WhatsApp
                </span>
              </a>
            </section>
          )}

          {/* ─── 6. Valuation Form ─── */}
          <section id="valuation" className="mb-20 scroll-mt-8">
            <div className="bg-tile rounded-[28px] p-2 sm:p-3">
              <div className="relative overflow-hidden bg-tile rounded-[22px]">
                <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-primary/5" />
                <div className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-primary/5" />

                <div className="relative z-10 px-5 sm:px-8 md:px-12 lg:px-16 py-8 sm:py-12 lg:py-14 flex flex-col lg:flex-row gap-10 lg:gap-16">
                  {/* Left - copy */}
                  <div className="flex-1 lg:max-w-md">
                    <h2 className="font-display text-[1.5rem] sm:text-[2rem] lg:text-[2.5rem] leading-[1.1] text-ink tracking-tight">
                      What's Your Property{" "}
                      <em className="text-primary">Worth?</em>
                    </h2>
                    <p className="text-ink-2 text-sm leading-relaxed mt-4">
                      Get a free, no-obligation valuation from a verified agent.
                      Share your property details and we'll connect you with the
                      right professional within 24 hours.
                    </p>

                    {/* Trust badges */}
                    <div className="flex flex-wrap gap-3 mt-8">
                      {["Free valuation", "No obligation", "24hr response"].map(
                        (badge) => (
                          <span
                            key={badge}
                            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-line text-ink-2 text-xs"
                          >
                            <CheckCircle className="w-3.5 h-3.5 text-primary" />
                            {badge}
                          </span>
                        ),
                      )}
                    </div>

                    {/* Stats */}
                    
                  </div>

                  {/* Right - form */}
                  <div className="flex-1">
                    {submitted ? (
                      <div className="h-full flex flex-col items-center justify-center text-center bg-tile rounded-[24px] p-10">
                        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-5">
                          <CheckCircle className="w-8 h-8 text-primary" />
                        </div>
                        <h3 className="font-heading font-bold text-ink text-xl">
                          Request Submitted
                        </h3>
                        <p className="text-ink-2 text-sm mt-2 max-w-xs">
                          A verified agent will contact you within 24 hours to
                          discuss your property valuation.
                        </p>
                        <button
                          onClick={() => setSubmitted(false)}
                          className="mt-6 h-10 px-6 rounded-full border border-line bg-white text-ink text-sm font-medium hover:bg-primary hover:text-white hover:border-primary transition-all duration-300"
                        >
                          Submit another
                        </button>
                      </div>
                    ) : (
                      <div className="bg-tile rounded-[24px] p-6">
                        <h3 className="font-heading font-bold text-ink text-base mb-5">
                          Property Details
                        </h3>
                        <form
                          className="flex flex-col gap-3"
                          onSubmit={(e) => {
                            e.preventDefault();
                            submitValuation();
                          }}
                        >
                          <input
                            type="text"
                            placeholder="Property address"
                            value={valuation.address}
                            onChange={(e) => setVal("address", e.target.value)}
                            disabled={valSubmitting}
                            className="h-11 px-4 rounded-full bg-white border border-line text-ink text-sm placeholder:text-ink-3 focus:outline-none focus:border-primary transition-colors disabled:opacity-60"
                          />
                          <select
                            value={valuation.propertyType}
                            onChange={(e) =>
                              setVal("propertyType", e.target.value)
                            }
                            disabled={valSubmitting}
                            className="h-11 px-4 rounded-full bg-white border border-line text-ink text-sm focus:outline-none focus:border-primary transition-colors appearance-none disabled:opacity-60"
                          >
                            <option value="">Property type</option>
                            <option value="Flat / Apartment">
                              Flat / Apartment
                            </option>
                            <option value="House">House</option>
                            <option value="Land">Land</option>
                            <option value="Commercial">Commercial</option>
                          </select>
                          <div className="grid grid-cols-2 gap-3">
                            <input
                              type="number"
                              min={0}
                              placeholder="Bedrooms"
                              value={valuation.beds}
                              onChange={(e) => setVal("beds", e.target.value)}
                              disabled={valSubmitting}
                              className="h-11 px-4 rounded-full bg-white border border-line text-ink text-sm placeholder:text-ink-3 focus:outline-none focus:border-primary transition-colors disabled:opacity-60"
                            />
                            <input
                              type="number"
                              min={0}
                              placeholder="Bathrooms"
                              value={valuation.baths}
                              onChange={(e) => setVal("baths", e.target.value)}
                              disabled={valSubmitting}
                              className="h-11 px-4 rounded-full bg-white border border-line text-ink text-sm placeholder:text-ink-3 focus:outline-none focus:border-primary transition-colors disabled:opacity-60"
                            />
                          </div>
                          <input
                            type="text"
                            placeholder="Estimated value (optional)"
                            value={valuation.estimatedValue}
                            onChange={(e) =>
                              setVal("estimatedValue", e.target.value)
                            }
                            disabled={valSubmitting}
                            className="h-11 px-4 rounded-full bg-white border border-line text-ink text-sm placeholder:text-ink-3 focus:outline-none focus:border-primary transition-colors disabled:opacity-60"
                          />

                          <div className="h-px bg-line my-1" />

                          <h3 className="font-heading font-bold text-ink text-base">
                            Your Details
                          </h3>
                          <input
                            type="text"
                            placeholder="Full name"
                            value={valuation.fullName}
                            onChange={(e) => setVal("fullName", e.target.value)}
                            disabled={valSubmitting}
                            autoComplete="name"
                            className="h-11 px-4 rounded-full bg-white border border-line text-ink text-sm placeholder:text-ink-3 focus:outline-none focus:border-primary transition-colors disabled:opacity-60"
                          />
                          <input
                            type="tel"
                            placeholder="Phone number"
                            value={valuation.phone}
                            onChange={(e) => setVal("phone", e.target.value)}
                            disabled={valSubmitting}
                            autoComplete="tel"
                            className="h-11 px-4 rounded-full bg-white border border-line text-ink text-sm placeholder:text-ink-3 focus:outline-none focus:border-primary transition-colors disabled:opacity-60"
                          />
                          <input
                            type="email"
                            placeholder="Email address"
                            value={valuation.email}
                            onChange={(e) => setVal("email", e.target.value)}
                            disabled={valSubmitting}
                            autoComplete="email"
                            className="h-11 px-4 rounded-full bg-white border border-line text-ink text-sm placeholder:text-ink-3 focus:outline-none focus:border-primary transition-colors disabled:opacity-60"
                          />

                          {valError && (
                            <p className="text-xs text-red-500 ml-1">
                              {valError}
                            </p>
                          )}

                          <button
                            type="submit"
                            disabled={valSubmitting}
                            className="mt-2 w-full h-12 rounded-full bg-primary text-white font-bold text-sm hover:bg-stage transition-colors duration-300 inline-flex items-center justify-center gap-2 shadow-[0_4px_16px_rgba(31,111,67,0.3)] disabled:opacity-60 disabled:cursor-not-allowed"
                          >
                            {valSubmitting ? "Sending…" : "Get free valuation"}
                            {!valSubmitting && (
                              <ArrowRight className="w-4 h-4" />
                            )}
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ─── 6. FAQ ─── */}
          <section className="mb-20">
            <div className="text-center mb-10">
              <h2 className="font-display text-[1.5rem] sm:text-[2rem] lg:text-[2.5rem] leading-[1.1] text-ink tracking-tight">
                Selling <em className="text-primary">FAQ</em>
              </h2>
              <p className="text-ink-2 text-sm mt-3 max-w-md mx-auto">
                Everything you need to know about selling on PropertyLoop
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {faqs.map((faq, i) => (
                <div
                  key={i}
                  className="group relative overflow-hidden bg-tile rounded-[24px] hover:shadow-[0_8px_32px_rgba(0,0,0,0.12)] hover:-translate-y-1 transition-all duration-300 p-6"
                >
                  {/* Clipped number circle */}
                  <div className="w-16 h-16 bg-primary/10 rounded-full absolute -right-3 -top-3">
                    <span className="absolute bottom-4 left-5 font-heading font-bold text-primary text-lg">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <h3 className="font-heading font-bold text-ink text-[15px] pr-8 mb-3">
                    {faq.q}
                  </h3>
                  <p className="text-ink-2 text-sm leading-relaxed">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Sell;
