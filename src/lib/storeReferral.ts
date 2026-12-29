// Agents share stores with links like /store/kachi-tiles?ref=CODE. The code is
// remembered for that store only, and sent with the order if the visitor buys.
import type { User } from "../api/types";

const KEY = "pl-store-referrals.v1";
const KEEP = 30 * 24 * 60 * 60 * 1000;

type Saved = Record<string, { code: string; at: number }>;

function read(): Saved {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return saved && typeof saved === "object" ? saved : {};
  } catch {
    return {};
  }
}

/** Keep the code from the page's address, if it has one. The latest link wins. */
export function rememberReferral(storeSlug: string) {
  const code = new URLSearchParams(window.location.search).get("ref")?.trim().toUpperCase();
  if (!code || !/^[A-Z0-9-]{3,40}$/.test(code)) return;
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...read(), [storeSlug]: { code, at: Date.now() } }));
  } catch {
    /* Private window: the visit is not counted, but buying still works. */
  }
}

export function referralFor(storeSlug: string): string | undefined {
  const saved = read()[storeSlug];
  return saved && Date.now() - saved.at < KEEP ? saved.code : undefined;
}

/** A link to a store page, carrying the agent's own code when an agent shares it. */
export function shareUrl(path: string, user: User | null): string {
  const code = user?.role === "AGENT" && user.referralCode;
  return `${window.location.origin}${path}${code ? `?ref=${encodeURIComponent(code)}` : ""}`;
}
