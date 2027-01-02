// Paystack sends buyers and sellers here after they pay.
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { BouncyLoader, Card } from "../components/agent/ui";
import { useAuth } from "../context/AuthContext";
import membershipService from "../api/services/membership";
import { roleDashboard } from "../lib/afterSignIn";

export default function MembershipCallback() {
  const [params] = useSearchParams();
  const reference = params.get("ref") || params.get("reference");
  const { user, refreshUser } = useAuth();
  const [result, setResult] = useState<"active" | "pending" | null>(null);

  useEffect(() => {
    if (!reference) return;
    let gone = false;
    membershipService
      .verify(reference)
      .then(async (payment) => {
        const paid = payment.paymentStatus === "success" && Date.parse(payment.accessUntil ?? "") > Date.now();
        if (paid) await refreshUser();
        if (!gone) setResult(paid ? "active" : "pending");
      })
      .catch(() => {
        if (!gone) setResult("pending");
      });
    return () => {
      gone = true;
    };
  }, [reference, refreshUser]);

  const active = result === "active";
  const seller = user?.role === "VENDOR";
  return (
    <main className="grid min-h-screen place-items-center bg-white px-5">
      <Card className="w-full max-w-md p-8 text-center">
        {reference && !result ? (
          <BouncyLoader label="Confirming your payment…" />
        ) : (
          <>
            <h1 className="text-xl font-bold">{active ? "You’re all set" : "Payment not confirmed yet"}</h1>
            <p className="mb-5 text-sm">
              {active
                ? "Your account is open on both the website and the app."
                : "If you sent the transfer, it can take a few minutes. Check it on the next page before paying again."}
            </p>
            <Link
              to={active ? roleDashboard[user?.role ?? "BUYER"] ?? "/" : "/membership"}
              className="font-semibold text-primary"
            >
              {active ? (seller ? "Open my store" : "Go to my account") : "Check my payment"}
            </Link>
          </>
        )}
      </Card>
    </main>
  );
}
