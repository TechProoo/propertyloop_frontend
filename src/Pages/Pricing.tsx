import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Check } from "lucide-react";
import Navbar from "../components/Home/Navbar";
import Footer from "@/components/Home/Footer";
import { useAuth } from "../context/AuthContext";
import { COMMISSION_RATES } from "../lib/storeCategories";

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
    <div className="min-h-screen bg-[#f6f4ef]">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 pt-28 pb-20">
        {/* Hero */}
        <div className="text-center max-w-2xl mx-auto">
          <span
            className="inline-block text-[11px] font-extrabold uppercase tracking-[0.18em] px-3 py-1 rounded-full"
            style={{ background: "#e3efe7", color: GREEN }}
          >
            Agent plans
          </span>
          <h1
            className="mt-4 font-heading font-extrabold tracking-tight text-[#1a2120]"
            style={{ fontSize: 42, letterSpacing: "-0.03em", lineHeight: 1.08 }}
          >
            PropertyLoop for agents
          </h1>
          <p className="mt-3 text-[15px] text-[#4d524f]">
            One monthly subscription gives you agent access on the website and app.
          </p>
        </div>

        <div className="mt-12 max-w-md mx-auto">
          <div
            className="rounded-[22px] p-7 flex flex-col bg-white relative"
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
            <h3 className="text-[15px] font-extrabold text-[#1a2120]">Agent subscription</h3>
            <div className="mt-2 flex items-baseline gap-1">
              <span
                className="font-heading font-extrabold text-[#1a2120]"
                style={{ fontSize: 40, letterSpacing: "-0.02em" }}
              >
                ₦5,000
              </span>
              <s className="text-base text-[#4d524f]">₦50,000</s>
              <span className="text-sm text-[#4d524f]">/ month</span>
            </div>
            <p className="mt-1.5 text-[13px] text-[#4d524f]">
              Renews monthly. Turn off automatic renewal anytime in Billing.
            </p>

            <Link
              to={ctaHref}
              className="mt-5 inline-flex items-center justify-center h-11 rounded-xl text-sm font-bold transition-colors"
              style={{ background: GREEN, color: "#fff" }}
            >
              {user?.role === "AGENT" ? "Open billing" : "Get started"}
            </Link>

            <ul className="mt-6 flex flex-col gap-2.5 list-none pl-0">
              {AGENT_FEATURES.map((f) => (
                <li key={f} className="flex items-start gap-2 text-[13px] text-[#4d524f]">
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
              className="font-heading font-extrabold tracking-tight text-[#1a2120]"
              style={{ fontSize: 34, letterSpacing: "-0.03em", lineHeight: 1.1 }}
            >
              Selling in the marketplace
            </h2>
            <p className="mt-3 text-[15px] text-[#4d524f]">
              Opening a store and listing products is free. We take a commission only when you sell, based on what your store sells.
            </p>
          </div>
          <div className="mt-10 grid sm:grid-cols-2 gap-5 max-w-3xl mx-auto">
            {COMMISSION_RATES.map(({ percent, categories }) => (
              <div key={percent} className="rounded-[22px] p-7 bg-white border border-[#dfe5dc]">
                <p className="font-heading font-extrabold text-[#1a2120]" style={{ fontSize: 40, letterSpacing: "-0.02em" }}>
                  {percent}%
                </p>
                <p className="text-sm text-[#4d524f]">of each sale</p>
                <ul className="mt-5 flex flex-col gap-2.5 list-none pl-0">
                  {categories.map((c) => (
                    <li key={c} className="flex items-start gap-2 text-[13px] text-[#4d524f]">
                      <Check className="w-4 h-4 shrink-0 mt-0.5" style={{ color: GREEN }} />
                      {c === "Other" ? "Everything else" : c}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-6 text-center text-[13px] text-[#4d524f] max-w-xl mx-auto">
            You set your own delivery price and keep all of it. On a ₦100,000 sofa, you get ₦93,000 plus your delivery fee.
          </p>
          <div className="mt-6 text-center">
            <Link
              to={user?.role === "VENDOR" ? "/marketplace/vendor" : "/onboarding?role=vendor"}
              className="inline-flex items-center justify-center h-11 px-7 rounded-xl text-sm font-bold"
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
