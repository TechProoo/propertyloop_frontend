// Numbers and motion shared by the "post a property" and "post a product" forms.
export const SPRING = { type: "spring", stiffness: 380, damping: 24 } as const;

const trim = (n: number) => String(Math.round(n * 100) / 100);

/** "₦185 million", so a missing zero is easy to spot. */
export function nairaWords(n: number) {
  if (n >= 1e9) return `₦${trim(n / 1e9)} billion`;
  if (n >= 1e6) return `₦${trim(n / 1e6)} million`;
  if (n >= 1e3) return `₦${trim(n / 1e3)} thousand`;
  return "";
}

export const withCommas = (raw: string) =>
  raw
    .replace(/\D/g, "")
    .replace(/^0+(?=\d)/, "")
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");

export const toNumber = (raw: string) => Number(raw.replace(/\D/g, "")) || 0;

/** Brings the first field that stopped the form into view, once the error lines have opened. */
export function scrollToField(name: string) {
  setTimeout(() => {
    document.querySelector(`[data-field="${name}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, 260);
}
