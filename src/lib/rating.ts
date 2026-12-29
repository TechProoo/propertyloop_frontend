/** Ratings run from 1 to 5, so 0 means nobody has rated it yet. */
export const ratingText = (rating: number) => (rating > 0 ? rating.toFixed(1) : "New");
