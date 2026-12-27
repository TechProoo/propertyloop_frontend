/**
 * Features that can be turned off without tearing the code out.
 *
 * Nothing here is deleted — a flag flipped back to true restores the feature
 * exactly as it was, which is the point: a half-removed feature leaves dead
 * links and 404s behind, and putting it back later becomes archaeology.
 */

/**
 * Artisan Corner — the vendor marketplace: browsing artisans, booking a job,
 * service escrow, and the vendor dashboard.
 *
 * Switched off on 5 October 2026 at the company's request. Everything stays
 * in the codebase, but no buyer or agent can see a service vendor: the ways in
 * are hidden here and the API has its own flag of the same name
 * (src/common/service-vendors.ts), which must be turned back on with this one. Existing vendor accounts remain, and
 * their open jobs and payouts are settled off-platform.
 */
export const ARTISAN_CORNER = false;

/**
 * Product Marketplace — real-estate commerce layer that replaces Artisan
 * Corner's slot in the product. Vendors build branded storefronts (their own
 * URL, logo, colours and inventory), customers check out through our cart,
 * and PropertyLoop takes a commission on every sale. Discovery is driven by
 * the hub page plus featured storefronts surfaced on the home page.
 */
export const PRODUCT_MARKETPLACE = true;
