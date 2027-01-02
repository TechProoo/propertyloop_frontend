// Where buyers and sellers pay for their month, see when it ends, and reach
// anything they had already paid for or sold.
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import PlanPage from "../components/PlanPage";
import { useAuth } from "../context/AuthContext";
import membershipService, { type MembershipInfo } from "../api/services/membership";
import marketplaceService from "../api/services/marketplace";
import shortletBookingsService from "../api/services/shortletBookings";
import { owesMembership, roleDashboard } from "../lib/afterSignIn";
import { planButton as button, planQuiet as quiet } from "../lib/planStyles";

const PATH = "/membership";

const BUYER = [
  "Message agents and book viewings",
  "Make offers and apply to rent",
  "Keep saved homes and searches on every device",
  "Use the same account on the website and the app",
];
const SELLER = [
  "Open your own store and list your products",
  "Get orders and manage deliveries",
  "See your sales and get paid to your bank",
  "Use the same account on the website and the app",
];

const STEPS = [
  { title: "Sign in", body: "Use the email and password you signed up with." },
  {
    title: "Pay ₦5,000",
    body: "Paystack’s secure page shows an account number. Transfer exactly ₦5,000 to it, then come straight back here.",
  },
  { title: "Use your account", body: "It opens as soon as Paystack confirms your transfer, here and in the app." },
];

const QUESTIONS = [
  {
    q: "Can I look around without paying?",
    a: "Yes. Browsing homes and products is free. You pay when you want an account.",
  },
  {
    q: "Will I be charged every month?",
    a: "No. You pay by bank transfer, so nothing is taken automatically. We email you before your month ends, and you pay ₦5,000 again to keep using your account.",
  },
  {
    q: "What if I don’t pay for the next month?",
    a: "Your account and everything in it stays. You just can’t use it until you pay. Orders and stays you already paid for are still yours, and sellers can still deliver orders and get their money.",
  },
  {
    q: "I paid but my account isn’t open",
    a: "Bank transfers can take a few minutes. Tap “Check my payment” on this page, or “Check again” in the iPhone app. If it still doesn’t change, contact us before paying again.",
  },
];

const day = (iso: string) => new Date(iso).toLocaleDateString("en-NG", { dateStyle: "medium" });

interface Kept {
  id: string;
  label: string;
  detail: string;
  to: string;
}

/** What they had already paid for, or still have to deliver. */
async function loadKept(seller: boolean): Promise<Kept[]> {
  const [orders, stays, sales] = await Promise.allSettled([
    marketplaceService.myOrders(),
    shortletBookingsService.list({ limit: 50 }),
    seller ? marketplaceService.vendorOrders() : Promise.resolve({ items: [] }),
  ]);
  const kept: Kept[] = [];
  if (sales.status === "fulfilled" && sales.value.items.length)
    kept.push({
      id: "sales",
      label: "Your store’s orders",
      detail: "Deliver them and see your earnings",
      to: "/marketplace/vendor",
    });
  if (orders.status === "fulfilled")
    for (const o of orders.value.items)
      if (o.status !== "PENDING" && o.status !== "CANCELLED")
        kept.push({
          id: o.id,
          label: `Order ${o.orderNumber}`,
          detail: `₦${o.total.toLocaleString("en-NG")}, placed ${day(o.placedAt)}`,
          to: `/marketplace/order/${o.reference}`,
        });
  if (stays.status === "fulfilled")
    for (const s of stays.value.items)
      if ((s.status === "PENDING" || s.status === "CONFIRMED") && Date.parse(s.checkOut) > Date.now())
        kept.push({
          id: s.id,
          label: s.listing?.title ?? "Shortlet stay",
          detail: `${day(s.checkIn)} to ${day(s.checkOut)}, ${s.status === "CONFIRMED" ? "confirmed" : "waiting for the host"}`,
          to: `/property/${s.listingId}`,
        });
  return kept;
}

export default function Membership() {
  const { user, loading, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [plan, setPlan] = useState<MembershipInfo | null>(null);
  const [kept, setKept] = useState<Kept[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const pays = !!user?.needsMembership;
  const seller = user?.role === "VENDOR";
  const confirmed = !!user?.emailVerifiedAt;
  const active = pays && !owesMembership(user);

  useEffect(() => {
    if (!pays || !confirmed) return;
    let gone = false;
    // Not fatal: paying asks the server again anyway.
    membershipService.get().then((info) => !gone && setPlan(info)).catch(() => {});
    if (!active) loadKept(seller).then((found) => !gone && setKept(found));
    return () => {
      gone = true;
    };
  }, [pays, confirmed, active, seller]);

  async function pay() {
    setBusy(true);
    setError("");
    try {
      const { paymentUrl, reference } = await membershipService.checkout();
      if (paymentUrl) window.location.assign(paymentUrl);
      else navigate(`/membership/callback?ref=${encodeURIComponent(reference)}`);
    } catch {
      setError("We couldn’t open the payment page. Please try again in a moment.");
      setBusy(false);
    }
  }

  async function check(reference: string) {
    setBusy(true);
    setError("");
    try {
      const payment = await membershipService.verify(reference);
      if (payment.paymentStatus === "success") {
        await refreshUser();
        setPlan(await membershipService.get());
      } else setError("Paystack hasn’t confirmed a transfer yet. If you just sent it, wait a few minutes and check again.");
    } catch {
      setError("We couldn’t check your payment. Please try again.");
    } finally {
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
            No account yet?{" "}
            <Link to="/onboarding" className={quiet}>
              Create one
            </Link>
          </p>
        </>
      );
    if (!pays)
      return (
        <>
          <p className="mb-4 text-sm leading-6 text-ink-2">
            {user.role === "AGENT"
              ? "You’re signed in as an agent. Agents pay from their own page."
              : "Your account doesn’t need a plan."}
          </p>
          <Link
            to={user.role === "AGENT" ? "/agent-access" : roleDashboard[user.role] ?? "/"}
            className={button}
            style={{ color: "#fff" }}
          >
            Continue
          </Link>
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
    const pending = plan?.pendingReference;
    const payButton = (
      <button type="button" onClick={pay} disabled={busy} className={button}>
        {busy ? "One moment…" : pending ? "Continue payment" : active ? "Pay for next month" : "Pay ₦5,000"}
        {busy ? null : <ArrowRight className="h-4 w-4" />}
      </button>
    );
    const checkButton = pending ? (
      <button type="button" onClick={() => check(pending)} disabled={busy} className={`${quiet} mt-4 block w-full text-center text-sm`}>
        Check my payment
      </button>
    ) : null;
    if (active)
      return (
        <>
          <p className="mb-4 text-sm leading-6 text-ink-2">
            Your account is paid until {day(user.membershipUntil!)}.
            {plan?.canPayAhead ? " You can pay now without losing any days." : ""}
          </p>
          {plan?.canPayAhead ? (
            <>
              {payButton}
              {checkButton}
            </>
          ) : (
            <Link to={roleDashboard[user.role] ?? "/"} className={button} style={{ color: "#fff" }}>
              {seller ? "Go to my store" : "Go to my account"} <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </>
      );
    return (
      <>
        {payButton}
        {checkButton}
        <p className="mt-4 text-center text-sm text-ink-2">
          Signed in as {user.email}.{" "}
          <button type="button" onClick={switchAccount} disabled={busy} className={quiet}>
            Not you?
          </button>
        </p>
        <p className="mt-3 text-center text-sm">
          <Link to="/" className={quiet}>
            Keep browsing for free
          </Link>
        </p>
      </>
    );
  };

  return (
    <PlanPage
      path={PATH}
      title={active ? "Your monthly *plan*" : seller ? "Pay to open your *store*" : "Pay to use your *account*"}
      body="Browsing PropertyLoop is free. An account costs ₦5,000 a month and works on both the website and the app."
      seo={{
        title: "Monthly plan",
        description: "Pay for your PropertyLoop account. One monthly plan covers the website and the app.",
      }}
      plan={seller ? "Seller plan" : "Buyer plan"}
      included={seller ? SELLER : BUYER}
      steps={STEPS}
      questions={QUESTIONS}
      error={error}
      above={
        kept.length ? (
          <section aria-labelledby="kept" className="mb-12 rounded-[28px] bg-tile p-6 sm:p-7">
            <h2 id="kept" className="m-0 font-heading text-lg font-bold text-stage">
              Still open to you
            </h2>
            <ul className="mt-3 list-none divide-y divide-[#d9dfd4] p-0">
              {kept.map((k) => (
                <li key={k.id}>
                  <Link to={k.to} className="flex items-center justify-between gap-4 py-4">
                    <span className="min-w-0">
                      <span className="block truncate font-heading text-[15px] font-bold text-ink">{k.label}</span>
                      <span className="block text-sm text-ink-2">{k.detail}</span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-primary" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null
      }
    >
      {next()}
      {plan?.payments.length ? (
        <div className="mt-7 border-t border-[#e6eae2] pt-6">
          <h3 className="m-0 font-heading text-sm font-bold text-stage">Your payments</h3>
          <ul className="mt-2 grid list-none gap-2 p-0">
            {plan.payments.map((p) => (
              <li key={p.id} className="flex justify-between gap-4 text-sm text-ink-2">
                <span>
                  {day(p.periodStart)} to {day(p.periodEnd)}
                </span>
                <span className="font-semibold text-ink">₦{(p.amountKobo / 100).toLocaleString("en-NG")}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </PlanPage>
  );
}
