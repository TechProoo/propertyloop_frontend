export const passwordOk = (p: string) =>
  p.length >= 8 && /[A-Z]/.test(p) && /[a-z]/.test(p) && /\d/.test(p);

/** Agency name saved for an agent who works alone. Same words as the app. */
export const INDEPENDENT_AGENT = "Independent agent";
