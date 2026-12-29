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
