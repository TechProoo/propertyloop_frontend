import HomesPage from "../components/HomesPage";

const PRICES = [
  { value: "", label: "Any price" },
  { value: "0-50000000", label: "Under ₦50M" },
  { value: "50000000-150000000", label: "₦50M – ₦150M" },
  { value: "150000000-300000000", label: "₦150M – ₦300M" },
  { value: "300000000-0", label: "₦300M+" },
];

export default function Buy() {
  return (
    <HomesPage
      type="SALE"
      title="Find the one that’s *yours*"
      body="Houses, apartments and land for sale across Nigeria. Message the agent straight from the listing."
      noun={["home for sale", "homes for sale"]}
      prices={PRICES}
      kinds={["Flat / Apartment", "House", "Land"]}
      seo={{
        title: "Properties for Sale in Nigeria",
        description:
          "Browse homes and land for sale across Lagos, Abuja, Port Harcourt and the rest of Nigeria, and message the listing agent directly on PropertyLoop.",
        path: "/buy",
        keywords:
          "property for sale Nigeria, houses for sale Lagos, buy property, land for sale, PropertyLoop",
      }}
    />
  );
}
