import { ARTISAN_CORNER, PRODUCT_MARKETPLACE } from "../config/features";
import type { User } from "../api/types";

export const roleDashboard: Record<string, string> = {
  BUYER: "/dashboard",
  AGENT: "/agent-dashboard",
  // Marketplace vendors manage their storefront here. Artisan Corner's vendor
  // dashboard stays reachable only while that feature is switched back on;
  // otherwise a vendor with no marketplace lands on the ordinary dashboard.
  VENDOR: PRODUCT_MARKETPLACE
    ? "/marketplace/vendor"
    : ARTISAN_CORNER
      ? "/vendor-dashboard"
      : "/dashboard",
};

/** A buyer or seller whose month isn't paid for. They can still look around. */
export function owesMembership(user: User | null | undefined): boolean {
  return !!user?.needsMembership && !(Date.parse(user.membershipUntil ?? "") > Date.now());
}

/** Where someone goes once signed in with a confirmed email. */
export function homeFor(user: User): string {
  // An agent who has never had a plan still has to pay. One whose plan ran out
  // goes to the dashboard, which takes them to Billing.
  if (user.role === "AGENT" && !user.agentAccessUntil) return "/agent-access";
  if (owesMembership(user)) return "/membership";
  return roleDashboard[user.role] ?? "/dashboard";
}
