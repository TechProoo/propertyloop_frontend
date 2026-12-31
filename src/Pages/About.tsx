import { Link } from "react-router-dom";
import Seo from "../components/Seo";
import {
  ArrowUpRight,
  ArrowRight,
  CheckCircle,
  ShieldCheck,
  TrendingUp,
  Lock,
  ClipboardList,
  Users,
  BarChart3,
  Wrench,
  Home,
  FileSignature,
  MapPin,
  Zap,
  Target,
  Globe,
  Heart,
} from "lucide-react";
import Navbar from "../components/Home/Navbar";
import Footer from "../components/Home/Footer";
import { ARTISAN_CORNER } from "../config/features";
import { Stage, stageButton } from "../components/ui/stage";

/* ─── Data ─── */

const problems = [
  {
    problem: "Inflated Pricing",
    reality: "No price history; agents re-list at higher prices freely",
    solution: "Full price history on every listing",
    icon: <TrendingUp className="w-5 h-5" />,
  },
  {
    problem: "Weak Trust",
    reality: "Verification is a paid add-on; scams are widespread",
    solution: "KYC-verified agents by default",
    icon: <ShieldCheck className="w-5 h-5" />,
  },
  {
    problem: "No Transactions",
    reality: "Platforms generate leads then step aside",
    solution: "Offers and direct messaging - all in-platform",
    icon: <FileSignature className="w-5 h-5" />,
  },
  {
    problem: "No Local Data",
    reality: "Zero neighbourhood-level insights on any Nigerian platform",
    solution: "Hyperlocal scores: power, flood, roads, schools, safety",
    icon: <MapPin className="w-5 h-5" />,
  },
  {
    problem: "Poor Agent Tools",
    reality: "No CRM, no analytics, no lead tracking",
    solution: "Full agent CRM with pipeline and per-listing analytics",
    icon: <BarChart3 className="w-5 h-5" />,
  },
  ARTISAN_CORNER
    ? {
        problem: "No Post-Move Support",
        reality: "Users leave platform to find plumbers and electricians",
        solution: "KYC-verified Service Vendors you can message and book",
        icon: <Wrench className="w-5 h-5" />,
      }
    : {
        problem: "No Repair History",
        reality: "Buyers take the seller's word for past work",
        solution: "A logbook that stays with each home",
        icon: <Wrench className="w-5 h-5" />,
      },
];

const artisanCards = [
  {
    title: "Artisan Corner",
    description:
      "Verified home service vendors - plumbers, electricians, builders - bookable and contactable inside the platform. No more hunting for tradespeople after you move in.",
    icon: <Wrench className="w-6 h-6" />,
    image:
      "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600&h=400&fit=crop",
  },
  {
    title: "Verified Vendors",
    description:
      "Every vendor on Artisan Corner is KYC-verified through Smile Identity. Browse ratings, message directly, and book with confidence - all without leaving the platform.",
    icon: <Lock className="w-6 h-6" />,
    image:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&h=400&fit=crop",
  },
];

const homeCards = [
  {
    title: "Straight to the Agent",
    description:
      "Message the listing agent, book a viewing and send your offer from the listing itself. The whole conversation stays in one place.",
    icon: <Users className="w-6 h-6" />,
    image:
      "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600&h=400&fit=crop",
  },
  {
    title: "A Marketplace for the Home",
    description:
      "Furniture, materials and lighting from sellers with their own storefronts, in one cart with one checkout.",
    icon: <Home className="w-6 h-6" />,
    image:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=600&h=400&fit=crop",
  },
];

const differentiators = [
  ...(ARTISAN_CORNER ? artisanCards : homeCards),
  {
    title: "Property Logbook",
    description:
      "A permanent, verifiable digital maintenance history attached to every property ID on the platform. Know exactly what was repaired, when, and by whom.",
    icon: <ClipboardList className="w-6 h-6" />,
    image:
      "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&h=400&fit=crop",
  },
];

const values = [
  {
    title: "Transparency",
    description:
      "Full price histories, verified documents, and neighbourhood data on every listing. No hidden fees, no inflated prices.",
    icon: <Target className="w-5 h-5" />,
  },
  {
    title: "Trust",
    description:
      "Agents send us their identity documents, and our team checks them before the verified badge appears.",
    icon: <ShieldCheck className="w-5 h-5" />,
  },
  {
    title: "Innovation",
    description:
      "From AI-powered search to predictive pricing and commute-time filters - we're building the future of Nigerian real estate.",
    icon: <Zap className="w-5 h-5" />,
  },
  {
    title: "Community",
    description:
      "Agents, buyers, and homeowners are all stakeholders. The platform grows when everyone succeeds.",
    icon: <Heart className="w-5 h-5" />,
  },
];

const timeline = [
  {
    phase: "Phase 1",
    period: "Foundation",
    description:
      "Core listings platform - Buy, Rent, Shortlet, and New Developments through verified agents. Map search, user accounts, and mobile-responsive frontend.",
  },
  {
    phase: "Phase 2",
    period: "Trust & Data",
    description:
      "Price history tracking, C of O verification, agent KYC, neighbourhood scorecards, and saved searches with alerts.",
  },
  {
    phase: "Phase 3",
    period: "Transactions & Tools",
    description:
      "Shortlet browsing, agent CRM dashboard, and the marketplace - connecting buyers, agents, and sellers in one place.",
  },
  {
    phase: "Phase 4",
    period: "Growth & Intelligence",
    description:
      "Property Logbook, AI natural language search, predictive pricing, market reports, and expansion to Abuja, Port Harcourt, Kano, and Ibadan.",
  },
];


/* ─── Component ─── */

const About = () => {
  return (
    <div className="min-h-screen bg-white">
      <Seo
        title="About PropertyLoop"
        description="PropertyLoop is Nigeria's modern real estate platform - built for buyers, renters and agents. Homes to buy, rent and book, direct messaging, and a property logbook on every home."
        path="/about"
        keywords="about PropertyLoop, real estate platform Nigeria, proptech Nigeria"
      />
      <Navbar />
<Stage title="Closing the loop on *Nigerian real estate*" body="From first search to signed contract, and everything that happens after the keys are handed over."><Link to="/onboarding" className={stageButton}>Join PropertyLoop</Link></Stage>

      <main className="w-full gutter pt-8 lg:pt-12 pb-0">
        <div className="max-w-7xl mx-auto">
                    

                    

          {/* ─── Mission ─── */}
          <section className="mb-20">
            <div className="text-center mb-12">
              <h2 className="font-display text-[1.5rem] sm:text-[2rem] lg:text-[2.5rem] leading-[1.1] text-ink tracking-tight">
                Built for <em className="text-primary">Nigeria</em>
              </h2>
              <p className="text-ink-2 text-sm mt-3 max-w-lg mx-auto leading-relaxed">
                Unlike existing platforms that stop at listing and lead
                generation, PropertyLoop closes the entire loop - from property
                discovery to signed tenancy agreement, and beyond into ongoing
                home management.
              </p>
            </div>

            <div className="flex flex-col lg:flex-row gap-8">
              <div className="flex-1 bg-tile rounded-[28px] p-8 sm:p-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                    <Globe className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-ink text-lg">
                      The Nigerian Problem
                    </h3>
                    <p className="text-ink-2 text-xs">
                      What we're fixing
                    </p>
                  </div>
                </div>
                <div className="flex flex-col gap-4">
                  {problems.map((item, i) => (
                    <div
                      key={i}
                      className="group bg-tile rounded-2xl p-4 hover:shadow-[0_4px_20px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 transition-all duration-300"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl bg-primary/5 flex items-center justify-center text-primary shrink-0 mt-0.5 group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                          {item.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-heading font-bold text-ink text-sm">
                            {item.problem}
                          </h4>
                          <p className="text-ink-3 text-xs mt-0.5">
                            {item.reality}
                          </p>
                          <p className="text-primary text-xs font-medium mt-1.5 flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" />
                            {item.solution}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Values */}
              <div className="lg:w-95 shrink-0 flex flex-col gap-5">
                <div className="bg-tile rounded-[28px] p-8">
                  <h3 className="font-heading font-bold text-ink text-lg mb-5">
                    Our Values
                  </h3>
                  <div className="flex flex-col gap-4">
                    {values.map((v, i) => (
                      <div key={i} className="flex gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                          {v.icon}
                        </div>
                        <div>
                          <h4 className="font-heading font-semibold text-ink text-sm">
                            {v.title}
                          </h4>
                          <p className="text-ink-2 text-xs mt-0.5 leading-relaxed">
                            {v.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick stat card */}
                <div className="bg-primary rounded-[28px] p-8 text-white">
                  <h3 className="font-heading font-bold text-lg mb-2">
                    Agent-First Model
                  </h3>
                  <p className="text-white/70 text-sm leading-relaxed">
                    PropertyLoop does not accept listings from individual
                    landlords. All listings are posted and managed by
                    KYC-verified real estate agents - raising listing quality
                    and making agents core platform stakeholders.
                  </p>
                  <Link
                    to="/find-agent"
                    className="mt-5 inline-flex items-center gap-2 h-10 px-6 rounded-full bg-white text-ink text-sm font-bold hover:bg-white/90 transition-colors"
                  >
                    Find an agent
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* ─── What Makes Us Different ─── */}
          <section className="mb-20">
            <div className="text-center mb-12">
              <h2 className="font-display text-[1.5rem] sm:text-[2rem] lg:text-[2.5rem] leading-[1.1] text-ink tracking-tight">
                Three things{" "}
                <em className="text-primary">no competitor has</em>
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {differentiators.map((item, i) => (
                <div
                  key={i}
                  className="group relative overflow-hidden bg-tile rounded-[24px] hover:shadow-[0_8px_32px_rgba(0,0,0,0.12)] hover:-translate-y-1 transition-all duration-300"
                >
                  {/* Image */}
                  <div className="h-48 overflow-hidden relative">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 right-3 w-10 h-10 bg-stage rounded-full flex items-center justify-center group-hover:bg-primary transition-colors duration-300">
                      <ArrowUpRight className="w-4 h-4 text-white" />
                    </div>
                  </div>

                  {/* Glass content */}
                  <div className="relative z-10 px-5 pb-5 pt-4">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                        {item.icon}
                      </div>
                      <h3 className="font-heading font-bold text-ink text-[16px]">
                        {item.title}
                      </h3>
                    </div>
                    <p className="text-ink-2 text-sm leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ─── Roadmap ─── */}
          <section className="mb-20">
            <div className="text-center mb-12">
              <h2 className="font-display text-[1.5rem] sm:text-[2rem] lg:text-[2.5rem] leading-[1.1] text-ink tracking-tight">
                Building the <em className="text-primary">future</em>
              </h2>
              <p className="text-ink-2 text-sm mt-3 max-w-md mx-auto">
                A phased approach to transforming Nigerian real estate
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {timeline.map((item, i) => (
                <div
                  key={i}
                  className="group relative overflow-hidden bg-tile rounded-[24px] hover:shadow-[0_8px_32px_rgba(0,0,0,0.12)] hover:-translate-y-1 transition-all duration-300 p-6"
                >
                  {/* Phase number */}
                  <div className="w-16 h-16 bg-primary/10 rounded-full absolute -right-3 -top-3">
                    <span className="absolute bottom-4 left-5 font-heading font-bold text-primary text-lg">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-4">
                    {i === 0 && <Home className="w-5 h-5" />}
                    {i === 1 && <ShieldCheck className="w-5 h-5" />}
                    {i === 2 && <FileSignature className="w-5 h-5" />}
                    {i === 3 && <Zap className="w-5 h-5" />}
                  </div>

                  <h3 className="font-heading font-bold text-ink text-[15px] mb-1">
                    {item.phase}
                  </h3>
                  <p className="text-primary text-xs font-medium mb-2">
                    {item.period}
                  </p>
                  <p className="text-ink-2 text-sm leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* ─── Platform stats ─── */}
          

          {/* ─── CTA ─── */}
          <section className="mb-20">
            <div className="bg-tile rounded-[24px] px-8 py-10 sm:px-12 text-center">
              <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-5">
                <Users className="w-7 h-7 text-primary" />
              </div>
              <h2 className="font-display text-ink text-xl sm:text-2xl">
                Ready to join PropertyLoop?
              </h2>
              <p className="text-ink-2 text-sm mt-2 max-w-md mx-auto">
                Whether you're buying, renting, or selling -
                PropertyLoop is built for you.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-6">
                <Link
                  to="/onboarding"
                  className="h-11 px-8 rounded-full bg-primary text-white text-sm font-bold hover:bg-stage transition-colors duration-300 inline-flex items-center gap-2 shadow-[0_4px_16px_rgba(31,111,67,0.3)]"
                >
                  Get started
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/find-agent"
                  className="h-11 px-8 rounded-full border border-line bg-white text-ink text-sm font-medium hover:bg-primary hover:text-white hover:border-primary transition-all duration-300 inline-flex items-center gap-2"
                >
                  Find an agent
                </Link>
              </div>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default About;
