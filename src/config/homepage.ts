/**
 * The homes shown as full-screen slides on the home page, in order.
 *
 * `photo` is which of the listing's pictures to use, counting from 0. Choose a
 * real photograph: many cover images are flyers with text and prices on them,
 * which do not work at this size.
 *
 * A home that is sold, rented, removed or no longer among the newest 100 drops
 * out by itself, and a recent well-photographed home takes its place.
 */
export const HOME_SLIDES: { id: string; photo: number }[] = [
  { id: "cmue8ymdx00c02knxfhpmoytu", photo: 0 }, // Ikate, apartments with pool
  { id: "cmuhbd9g000dp2knxu5vmikfq", photo: 1 }, // Lekki Phase II, 5-bed duplex
  { id: "cmtct20gj00aa1cqydp9sopht", photo: 0 }, // Victoria Island, 4-bed terrace
  { id: "cmtcp6yqp008t1cqywdstf9re", photo: 0 }, // Ikoyi, 3-bed maisonette
];
