/** What a store can sell. Used by the store form and the vendor sign-up. */
export const STORE_CATEGORIES = [
  "Furniture & Interiors",
  "Building Materials",
  "Lighting & Decor",
  "Smart Home",
  "Tools & Hardware",
  "Landscaping",
  "Kitchen & Bath",
  "Appliances",
  "Other",
];

/** What PropertyLoop takes from a sale. The server's rates are in marketplace.constants.ts. */
const LOWER_RATE = ["Building Materials", "Smart Home", "Appliances"];
export const COMMISSION_RATES = [
  { percent: 5, categories: LOWER_RATE },
  { percent: 7, categories: STORE_CATEGORIES.filter((c) => !LOWER_RATE.includes(c)) },
];

const tidy = (s: string) => {
  const c = s.trim().toLowerCase();
  // Buttons and older links say "Furniture"; stores save "Furniture & Interiors".
  return c === "furniture & interiors" ? "furniture" : c;
};

export const sameCategory = (a: string, b: string) => tidy(a) === tidy(b);

/** True when every word typed appears somewhere in the given texts. */
export const matchesSearch = (query: string, ...texts: (string | undefined)[]) => {
  const all = texts.join(" ").toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => all.includes(word));
};
