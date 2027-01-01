const PRODUCTION_API_URL = "https://propertyloopbackend-production.up.railway.app/api";

// A hosting environment can override .env.production. Correct the former
// Railway hostname here so requests, chat, and media use the restored backend.
export function resolveApiUrl(value: string): string {
  return value.trim().replace(/\/+$/, "").replace(
    /^https:\/\/propertyloop-backend\.up\.railway\.app(?=\/|$)/,
    "https://propertyloopbackend-production.up.railway.app",
  );
}

export const API_BASE = resolveApiUrl(
  import.meta.env.VITE_API_URL ||
    (import.meta.env.PROD ? PRODUCTION_API_URL : "http://localhost:3000/api"),
);

/**
 * Where the calls that set or read the sign-in cookie go. On the live site this
 * is the site itself, which forwards them to the API (public/_redirects). Sent
 * straight to the API's own domain the cookie is third-party, and Safari drops
 * it: every page load signed people out, including the return from Paystack.
 */
export const AUTH_BASE = import.meta.env.PROD ? "/api" : API_BASE;
