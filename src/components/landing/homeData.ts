import { useCallback, useEffect, useState } from "react";
import listingsService from "../../api/services/listings";
import type { Listing } from "../../api/types";

/**
 * Loads something once and says how it went. `load` must be a stable
 * reference (a module-level function), otherwise it runs again every render.
 */
export function useLoad<T>(load: () => Promise<T>) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    attempt: number;
    load: () => Promise<T>;
    data?: T;
    failed?: boolean;
  }>();

  useEffect(() => {
    let live = true;
    load().then(
      (data) => live && setResult({ attempt, load, data }),
      () => live && setResult({ attempt, load, failed: true }),
    );
    return () => {
      live = false;
    };
  }, [attempt, load]);

  const settled = result?.attempt === attempt && result.load === load;
  return {
    loading: !settled,
    data: settled ? result.data : undefined,
    failed: Boolean(settled && result.failed),
    retry: useCallback(() => setAttempt((n) => n + 1), []),
  };
}

let recent: Promise<Listing[]> | undefined;

/**
 * The newest 100 listings, fetched once and shared by the slides, the video
 * tours and the logbook. It is deliberately the list and not one request per
 * home: GET /listings/:id counts as a view, and the home page must not run up
 * an agent's view count.
 */
export function recentListings(): Promise<Listing[]> {
  recent ??= listingsService
    .list({ limit: 100, sort: "newest" })
    .then((page) => page.items)
    .catch((error) => {
      recent = undefined;
      throw error;
    });
  // Keep it fresh for someone who comes back to the home page later.
  setTimeout(() => (recent = undefined), 60_000);
  return recent;
}

/** "5 BEDROOM DUPLEX WITH BQ" reads as shouting at this size. */
export function calmTitle(title: string): string {
  const trimmed = title.trim();
  const letters = trimmed.replace(/[^a-z]/gi, "");
  const capitals = letters.replace(/[^A-Z]/g, "").length;
  if (letters.length < 6 || capitals / letters.length < 0.7) return trimmed;
  const lower = trimmed
    .toLowerCase()
    .replace(/\b(bq|sqm|vgc|gvc|c of o)\b/g, (word) =>
      word === "c of o" ? "C of O" : word.toUpperCase(),
    );
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

/** "/yr" and "yr" are both stored; show either as "/ yr". */
export function periodLabel(period?: string | null): string {
  const clean = period?.replace(/^\//, "").trim().toLowerCase();
  return clean ? ` / ${clean}` : "";
}
