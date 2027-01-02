import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Check } from "lucide-react";
import Navbar from "../components/Home/Navbar";
import Footer from "@/components/Home/Footer";
import { useAuth } from "../context/AuthContext";
import { COMMISSION_RATES } from "../lib/storeCategories";
import { Stage } from "../components/ui/stage";

const GREEN = "#1f6f43";

const AGENT_FEATURES = [
  "Unlimited active listings",
  "Full agent profile",
  "Buyer contact & WhatsApp enquiries",
  "Phone number on listings",
  "Search placement & listing analytics",
];

export default function Pricing() {
  const { user } = useAuth();
  const { hash } = useLocation();
  // The marketplace links straight to the commission rates.
  useEffect(() => {
    if (hash === "#marketplace") document.getElementById("marketplace")?.scrollIntoView();
  }, [hash]);
  const ctaHref = user?.role === "AGENT" ? "/agent-dashboard/subscription" : "/onboarding";

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
<Stage center title="PropertyLoop for *agents*" body="One monthly subscription gives you agent access on the website and app." />

      <main className="max-w-6xl mx-auto px-4 pt-8 lg:pt-12 pb-20">
                

        <div className="mt-4 max-w-md mx-auto">
          <div
            className="rounded-[28px] p-7 flex flex-col bg-white relative"
            style={{
              border: `2px solid ${GREEN}`,
              boxShadow: "0 18px 40px -22px rgba(31,111,67,0.45)",
            }}
          >
            <span
              className="absolute -top-3 left-7 text-[10px] font-extrabold uppercase tracking-wide px-2.5 py-1 rounded-full text-white"
              style={{ background: GREEN }}
            >
              Everything included
            </span>
            <h3 className="text-[15px] font-extrabold text-ink">Agent subscription</h3>
            <div className="mt-2 flex items-baseline gap-1">
              <span
                className="font-heading font-extrabold text-ink"
                style={{ fontSize: 40, letterSpacing: "-0.02em" }}
              >
                ₦5,000
              </span>
              <s className="text-base text-ink-2">₦50,000</s>
              <span className="text-sm text-ink-2">/ month</span>
            </div>
            <p className="mt-1.5 text-[13px] text-ink-2">
              Pay by bank transfer, one month at a time.
            </p>

            <Link
              to={ctaHref}
              className="mt-5 inline-flex items-center justify-center h-12 rounded-full text-sm font-bold transition-colors"
              style={{ background: GREEN, color: "#fff" }}
            >
              {user?.role === "AGENT" ? "Open billing" : "Get started"}
            </Link>

            <ul className="mt-6 flex flex-col gap-2.5 list-none pl-0">
              {AGENT_FEATURES.map((f) => (
                <li key={f} className="flex items-start gap-2 text-[13px] text-ink-2">
                  <Check className="w-4 h-4 shrink-0 mt-0.5" style={{ color: GREEN }} />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <section id="marketplace" className="mt-24 scroll-mt-28" aria-labelledby="marketplace-title">
          <div className="text-center max-w-2xl mx-auto">
            <h2
              id="marketplace-title"
              className="font-display text-ink"
              style={{ fontSize: 38, letterSpacing: "-0.02em", lineHeight: 1.1 }}
            >
              Selling in the marketplace
            </h2>
            <p className="mt-3 text-[15px] text-ink-2">
              A seller account costs ₦5,000 a month, paid by bank transfer, and you can list as many products as you like. We also take a commission only when you sell, based on what your store sells.
            </p>
          </div>
          <div className="mt-10 grid sm:grid-cols-2 gap-5 max-w-3xl mx-auto">
            {COMMISSION_RATES.map(({ percent, categories }) => (
              <div key={percent} className="rounded-[28px] bg-tile p-7">
                <p className="font-heading font-extrabold text-ink" style={{ fontSize: 40, letterSpacing: "-0.02em" }}>
                  {percent}%
                </p>
                <p className="text-sm text-ink-2">of each sale</p>
                <ul className="mt-5 flex flex-col gap-2.5 list-none pl-0">
                  {categories.map((c) => (
                    <li key={c} className="flex items-start gap-2 text-[13px] text-ink-2">
                      <Check className="w-4 h-4 shrink-0 mt-0.5" style={{ color: GREEN }} />
                      {c === "Other" ? "Everything else" : c}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-6 text-center text-[13px] text-ink-2 max-w-xl mx-auto">
            You set your own delivery price and keep all of it. On a ₦100,000 sofa, you get ₦93,000 plus your delivery fee.
          </p>
          <div className="mt-6 text-center">
            <Link
              to={user?.role === "VENDOR" ? "/marketplace/vendor" : "/onboarding?role=vendor"}
              className="inline-flex items-center justify-center h-12 px-7 rounded-full text-sm font-bold"
              style={{ background: GREEN, color: "#fff" }}
            >
              {user?.role === "VENDOR" ? "Open my store" : "Start selling"}
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
