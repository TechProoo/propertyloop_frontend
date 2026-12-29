// Where agents finish setting up: what the monthly plan is, how it works, and
// one button that always does the right next thing for whoever is looking.
// Linked from the email agents get once they confirm their address.
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Check, ChevronDown, Lock } from "lucide-react";
import Navbar from "../components/Home/Navbar";
import Footer from "@/components/Home/Footer";
import Seo from "../components/Seo";
import { useAuth } from "../context/AuthContext";
import subscriptionsService, { type SubscriptionInfo } from "../api/services/subscriptions";

const PATH = "/agent-access";

const INCLUDED = [
  "Post and manage your property listings",
  "Get buyer enquiries and reply in one inbox",
  "Confirm viewings and answer offers",
  "See how many people view each listing",
  "Use the same account on the website and the app",
];

const STEPS = [
  {
    title: "Sign in",
    body: "Use the same email and password as in the PropertyLoop app.",
  },
  {
    title: "Pay ₦5,000",
    body: "You pay on Paystack’s secure page, then come straight back here.",
  },
  {
    title: "Open the app",
    body: "Tap “Check again” if it still says your account isn’t active. Your dashboard opens.",
  },
];

const QUESTIONS = [
  {
    q: "Will I be charged every month?",
    a: "Yes. The plan renews by itself each month, ₦5,000 at a time, until you turn renewal off.",
  },
  {
    q: "How do I stop it?",
    a: "Open Billing in your agent dashboard and turn off automatic renewal. You keep your access until the end of the month you paid for.",
  },
  {
    q: "I paid but the app says my account isn’t active",
    a: "Tap “Check again” in the app, or “Refresh billing” in Billing on this website. If it still doesn’t change, contact us before paying again.",
  },
  {
    q: "Do buyers and renters pay this?",
    a: "No. Only agents pay. Buying, renting and browsing on PropertyLoop need no subscription.",
  },
];

const button =
  "inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#1f6f43] px-6 font-heading text-[15px] font-bold text-white transition-colors hover:bg-[#185a36] disabled:opacity-60";
const quiet = "font-semibold text-[#1f6f43] underline-offset-4 hover:underline";

export default function AgentAccess() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const [plan, setPlan] = useState<SubscriptionInfo | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [now] = useState(() => Date.now());

  const isAgent = user?.role === "AGENT";
  const confirmed = !!user?.emailVerifiedAt;
  const accessUntil = plan?.accessUntil ?? user?.agentAccessUntil ?? "";
  const active = isAgent && Date.parse(accessUntil) > now;

  useEffect(() => {
    if (!isAgent || !confirmed) return;
    let gone = false;
    subscriptionsService
      .get()
      .then((info) => !gone && setPlan(info))
      // Not fatal: paying asks the server again anyway.
      .catch(() => {});
    return () => {
      gone = true;
    };
  }, [isAgent, confirmed]);

  async function pay() {
    setBusy(true);
    setError("");
    try {
      const { paymentUrl, reference } = await subscriptionsService.checkout();
      if (paymentUrl) window.location.assign(paymentUrl);
      else navigate(`/agent/subscription/callback?ref=${encodeURIComponent(reference)}`);
    } catch {
      setError("We couldn’t open the payment page. Please try again in a moment.");
      setBusy(false);
    }
  }

  async function switchAccount() {
    setBusy(true);
    await logout().catch(() => {});
    navigate(`/login?redirect=${PATH}`);
  }

  const next = () => {
    if (loading) return <div className="h-12 animate-pulse rounded-full bg-[#e3efe7]" aria-label="Loading" />;
    if (!user)
      return (
        <>
          <Link to={`/login?redirect=${PATH}`} className={button} style={{ color: "#fff" }}>
            Sign in to continue <ArrowRight className="h-4 w-4" />
          </Link>
          <p className="mt-4 text-center text-sm text-[#4d524f]">
            No agent account yet?{" "}
            <Link to="/onboarding" className={quiet}>
              Create one
            </Link>
          </p>
        </>
      );
    if (!isAgent)
      return (
        <>
          <p className="mb-4 text-sm leading-6 text-[#4d524f]">
            You’re signed in as {user.email}, which isn’t an agent account.
          </p>
          <button type="button" onClick={switchAccount} disabled={busy} className={button}>
            Use another account
          </button>
        </>
      );
    if (!confirmed)
      return (
        <>
          <p className="mb-4 text-sm leading-6 text-[#4d524f]">First, confirm your email address: {user.email}.</p>
          <Link to="/verify-email-required" className={button} style={{ color: "#fff" }}>
            Confirm my email
          </Link>
        </>
      );
    if (active)
      return (
        <>
          <p className="mb-4 text-sm leading-6 text-[#4d524f]">
            Your account is active until{" "}
            {new Date(accessUntil).toLocaleDateString("en-NG", { dateStyle: "medium" })}. You can go back to the app now.
          </p>
          <Link to="/agent-dashboard" className={button} style={{ color: "#fff" }}>
            Go to my dashboard <ArrowRight className="h-4 w-4" />
          </Link>
        </>
      );
    return (
      <>
        <button type="button" onClick={pay} disabled={busy} className={button}>
          {busy ? "Opening Paystack…" : plan?.pendingReference ? "Continue payment" : "Pay ₦5,000"}
          {busy ? null : <ArrowRight className="h-4 w-4" />}
        </button>
        <p className="mt-4 text-center text-sm text-[#4d524f]">
          Signed in as {user.email}.{" "}
          <button type="button" onClick={switchAccount} disabled={busy} className={quiet}>
            Not you?
          </button>
        </p>
      </>
    );
  };

  return (
    <div className="min-h-screen bg-[#f6f4ef]">
      <Seo
        title="Agent access"
        description="Finish setting up your PropertyLoop agent account. One monthly plan covers the website and the app."
        path={PATH}
      />
      <Navbar />

      <main className="mx-auto max-w-6xl px-5 pb-20 pt-10 lg:pt-16">
        <div className="grid items-start gap-10 lg:grid-cols-[1.15fr_1fr] lg:grid-rows-[auto_1fr] lg:gap-x-16">
          <div>
            <h1 className="m-0 max-w-xl font-heading text-4xl font-extrabold leading-[1.08] tracking-tight text-[#0b1d13] sm:text-5xl">
              Finish setting up your agent account
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-[#4d524f]">
              Agents use PropertyLoop on a monthly plan. Pay here and your account opens on both the website and
              the app.
            </p>
          </div>

          <section
            aria-labelledby="plan"
            className="overflow-hidden rounded-[28px] bg-white shadow-[0_24px_60px_-32px_rgba(11,29,19,0.45)] lg:sticky lg:top-28 lg:col-start-2 lg:row-span-2 lg:row-start-1"
          >
            <div
              className="px-7 pb-7 pt-8 text-white"
              style={{ background: "radial-gradient(120% 140% at 100% 100%, #1f6f43 0%, #0b1d13 62%)" }}
            >
              <h2 id="plan" className="m-0 font-heading text-[15px] font-semibold text-white/80">
                Agent plan
              </h2>
              <p className="mt-2 font-heading text-5xl font-extrabold tracking-tight">
                ₦5,000 <span className="text-base font-medium tracking-normal text-white/70">a month</span>
              </p>
              <p className="mt-3 text-sm leading-6 text-white/75">Renews monthly. Turn it off any time in Billing.</p>
            </div>
            <div className="p-7">
              {next()}
              {error ? (
                <p role="alert" className="mt-4 text-sm font-semibold text-[#b93636]">
                  {error}
                </p>
              ) : null}
              <ul className="mt-7 grid list-none gap-3 border-t border-[#e6eae2] p-0 pt-6">
                {INCLUDED.map((line) => (
                  <li key={line} className="flex items-start gap-3 text-sm leading-5 text-[#273d31]">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1f6f43]" /> {line}
                  </li>
                ))}
              </ul>
              <p className="mt-6 flex items-center gap-2 text-xs text-[#5d6560]">
                <Lock className="h-3.5 w-3.5" /> Paystack handles your payment. We don’t see your card number.
              </p>
            </div>
          </section>

          <ol className="m-0 grid list-none gap-7 p-0">
            {STEPS.map((step, i) => (
              <li key={step.title} className="flex gap-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#0b1d13] font-heading text-[15px] font-bold text-[#a3e635]">
                  {i + 1}
                </span>
                <div className="pt-1.5">
                  <h2 className="m-0 font-heading text-lg font-bold text-[#0b1d13]">{step.title}</h2>
                  <p className="mt-1 max-w-md text-[15px] leading-6 text-[#4d524f]">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <section aria-labelledby="questions" className="mt-20 max-w-3xl">
          <h2 id="questions" className="m-0 font-heading text-3xl font-extrabold tracking-tight text-[#0b1d13]">
            Before you pay
          </h2>
          <div className="mt-6 border-t border-[#d9dfd4]">
            {QUESTIONS.map(({ q, a }) => (
              <details key={q} className="group border-b border-[#d9dfd4]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-heading text-base font-bold text-[#0b1d13] [&::-webkit-details-marker]:hidden">
                  {q}
                  <ChevronDown className="h-5 w-5 shrink-0 text-[#1f6f43] transition-transform group-open:rotate-180" />
                </summary>
                <p className="m-0 pb-5 pr-9 text-[15px] leading-7 text-[#4d524f]">{a}</p>
              </details>
            ))}
          </div>
          <p className="mt-6 text-[15px] text-[#4d524f]">
            Still stuck?{" "}
            <Link to="/contact" className={quiet}>
              Contact us
            </Link>
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
}
