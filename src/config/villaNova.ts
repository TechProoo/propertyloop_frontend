import two from "../assets/villa-nova/two-bedroom.webp";
import three from "../assets/villa-nova/three-bedroom.webp";
import five from "../assets/villa-nova/five-bedroom.webp";
import siteStill from "../assets/villa-nova/site-video.webp";
import areaStill from "../assets/villa-nova/neighbourhood-video.webp";

const VIDEOS =
  "https://pub-c898594ed0304afe82dc69a1e671d46b.r2.dev/listings-videos";

export interface VillaHome {
  /** The PropertyLoop stock listing. Enquiries are filed against it. */
  id: string;
  beds: number;
  name: string;
  /** Short enough to be spelled out in sand. */
  price: string;
  priceLabel: string;
  deposit: string;
  note: string;
  photo: string;
  /** Which part to keep when the picture is cropped narrower. */
  focus: string;
  alt: string;
}

/**
 * Villa Nova Bungalows, Abijo. Each home is also a listing in PropertyLoop
 * stock: if a price changes there, change it here too.
 */
export const VILLA_HOMES: VillaHome[] = [
  {
    id: "cmuy2fui3000t2kqq3fj4tlj0",
    beds: 2,
    name: "Semi-detached bungalow",
    price: "₦77.5M",
    priceLabel: "₦77,500,000",
    deposit: "₦5,000,000",
    note: "One half of a pair, and the lowest price on the estate.",
    photo: two,
    focus: "14%",
    alt: "Design image of a pair of two-bedroom semi-detached bungalows at dusk, a car parked in front of each",
  },
  {
    id: "cmy44wpx50000bov2zjbn0iai",
    beds: 3,
    name: "Bungalow",
    price: "₦105.5M",
    priceLabel: "₦105,500,000",
    deposit: "₦5,000,000",
    note: "One more bedroom for the same deposit. This home has no pool.",
    photo: three,
    focus: "35%",
    alt: "Design image of a three-bedroom bungalow with a covered porch on a paved estate road",
  },
  {
    id: "cmy44wq2i0001bov2t1nv3sng",
    beds: 5,
    name: "Waterfront villa",
    price: "₦190.5M",
    priceLabel: "₦190,500,000",
    deposit: "₦10,000,000",
    note: "The largest home, on the waterfront, with a swimming pool.",
    photo: five,
    focus: "88%",
    alt: "Design image of a five-bedroom villa in pale stone with a covered space for two cars",
  },
];

export const VILLA_FILMS = [
  {
    title: "The site and the prices",
    length: "1:35",
    src: `${VIDEOS}/1798272301726-61bb6a33.mp4`,
    still: siteStill,
  },
  {
    title: "The neighbourhood",
    length: "1:40",
    src: `${VIDEOS}/1798272301726-3c7e4549.mp4`,
    still: areaStill,
  },
];
