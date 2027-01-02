// Where agents finish setting up: what the monthly plan is, how it works, and
// one button that always does the right next thing for whoever is looking.
// Linked from the email agents get once they confirm their address.
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import PlanPage from "../components/PlanPage";
import { useAuth } from "../context/AuthContext";
import subscriptionsService, { type SubscriptionInfo } from "../api/services/subscriptions";
import { planButton as button, planQuiet as quiet } from "../lib/planStyles";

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
    body: "Use the email and password you signed up with.",
  },
  {
    title: "Pay ₦5,000",
    body: "Paystack’s secure page shows an account number. Transfer exactly ₦5,000 to it, then come straight back here.",
  },
  {
    title: "Open your dashboard",
    body: "Use it here or in the app. If the app still says your account isn’t active, tap “Check again”.",
  },
];

const QUESTIONS = [
  {
    q: "Will I be charged every month?",
    a: "No. You pay by bank transfer, so nothing is taken automatically. When your month ends, pay ₦5,000 again to keep your access.",
  },
  {
    q: "What if I paid by card before?",
    a: "Your plan still renews from that card each month. To stop it, open Billing in your agent dashboard and turn off automatic renewal. You keep your access until the end of the month you paid for.",
  },
  {
    q: "I paid but the app says my account isn’t active",
    a: "Tap “Check again” in the app, or “Refresh billing” in Billing on this website. If it still doesn’t change, contact us before paying again.",
  },
  {
    q: "Do buyers and sellers pay too?",
    a: "Yes, an account costs ₦5,000 a month for them as well. Browsing PropertyLoop without an account is free.",
  },
];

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
          <p className="mt-4 text-center text-sm text-ink-2">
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
          <p className="mb-4 text-sm leading-6 text-ink-2">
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
          <p className="mb-4 text-sm leading-6 text-ink-2">First, confirm your email address: {user.email}.</p>
          <Link to="/verify-email-required" className={button} style={{ color: "#fff" }}>
            Confirm my email
          </Link>
        </>
      );
    if (active)
      return (
        <>
          <p className="mb-4 text-sm leading-6 text-ink-2">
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
        <p className="mt-4 text-center text-sm text-ink-2">
          Signed in as {user.email}.{" "}
          <button type="button" onClick={switchAccount} disabled={busy} className={quiet}>
            Not you?
          </button>
        </p>
      </>
    );
  };

  return (
    <PlanPage
      path={PATH}
      title="Finish setting up your *agent account*"
      body="Agents use PropertyLoop on a monthly plan. Pay here and your account opens on both the website and the app."
      seo={{
        title: "Agent access",
        description:
          "Finish setting up your PropertyLoop agent account. One monthly plan covers the website and the app.",
      }}
      plan="Agent plan"
      included={INCLUDED}
      steps={STEPS}
      questions={QUESTIONS}
      error={error}
    >
      {next()}
    </PlanPage>
  );
}
