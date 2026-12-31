import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { PRODUCT_MARKETPLACE } from "../../config/features";
import { StageLight, StageWords } from "../ui/stage";
import Deck from "./Deck";

const MODES = [
  { label: "Buy", path: "/buy", popular: ["Lekki", "Ikoyi", "Ajah"] },
  { label: "Rent", path: "/rent", popular: ["Yaba", "Surulere", "Gbagada"] },
  {
    label: "Shortlet",
    path: "/shortlet",
    popular: ["Victoria Island", "Ikoyi", "Lekki"],
  },
  ...(PRODUCT_MARKETPLACE
    ? [
        {
          label: "Shop",
          path: "/marketplace/products",
          popular: ["Sofas", "Tiles", "Lighting"],
        },
      ]
    : []),
];

/** The dark top of the phone app's home screen: search on one side, the deck
 *  of new homes on the other. */
export default function Hero() {
  const [mode, setMode] = useState(MODES[0]);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const shopping = mode.label === "Shop";

  function destination(term: string) {
    const clean = term.trim();
    return clean ? `${mode.path}?q=${encodeURIComponent(clean)}` : mode.path;
  }

  return (
    <section className="hero stage" aria-labelledby="hero-title">
      <StageLight />
      <div className="wrap hero-in">
        <div className="hero-words">
          <h1 id="hero-title" className="stage-rise">
            <StageWords>Find your next *home* in Nigeria</StageWords>
          </h1>
          <p className="stage-rise hero-lede">
            Homes to buy, rent or stay in for the night, and everything to
            furnish them with.
          </p>
          <form
            className="stage-rise hero-search"
            role="search"
            aria-label="Find a home or product"
            onSubmit={(event) => {
              event.preventDefault();
              navigate(destination(query));
            }}
          >
            <div className="hero-modes" role="group" aria-label="Search category">
              {MODES.map((item) => (
                <button
                  type="button"
                  key={item.label}
                  aria-pressed={mode === item}
                  onClick={() => {
                    setMode(item);
                    setQuery("");
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="hero-field">
              <Search size={20} aria-hidden="true" />
              <input
                aria-label={shopping ? "Product to search for" : "City, area or estate"}
                placeholder={shopping ? "Product name" : "City, area or estate"}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <button className="hero-go">Search</button>
            </div>
          </form>
          <p className="stage-rise hero-popular">
            <span>Popular</span>
            {mode.popular.map((term) => (
              <Link key={term} to={destination(term)}>
                {term}
              </Link>
            ))}
          </p>
        </div>
        <Deck />
      </div>
    </section>
  );
}
