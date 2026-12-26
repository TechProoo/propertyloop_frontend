import { useLayoutEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Search } from "lucide-react";
import avenue from "../../assets/hero_img_2.jpg";
import rooftops from "../../assets/hero_rooftops.webp";
import { PRODUCT_MARKETPLACE } from "../../config/features";

gsap.registerPlugin(ScrollTrigger);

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

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const [mode, setMode] = useState(MODES[0]);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const shopping = mode.label === "Shop";

  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        gsap.from(".hero-name span", {
          yPercent: 95,
          duration: 1.5,
          delay: 0.25,
          ease: "power3.out",
        });
        // Scrolling on, the name sinks back behind the houses.
        gsap.to(".hero-name", {
          yPercent: 85,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom 30%",
            scrub: true,
          },
        });
      },
      root,
    );
    return () => media.revert();
  }, []);

  function destination(term: string) {
    const clean = term.trim();
    return clean ? `${mode.path}?q=${encodeURIComponent(clean)}` : mode.path;
  }

  return (
    <section ref={root} className="hero" aria-labelledby="hero-title">
      <div className="hero-scene" aria-hidden="true">
        <img src={avenue} alt="" width={1200} height={900} fetchPriority="high" />
      </div>
      <div className="hero-name" aria-hidden="true">
        <span>PropertyLoop</span>
      </div>
      <div className="hero-scene" aria-hidden="true">
        <img src={rooftops} alt="" width={1200} height={500} />
      </div>
      <div className="hero-shade" aria-hidden="true" />

      <div className="hero-body">
        <h1 id="hero-title">Find your next home in Nigeria</h1>
        <form
          className="hero-search"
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
          <input
            aria-label={shopping ? "Product to search for" : "City, area or estate"}
            placeholder={shopping ? "Product name" : "City, area or estate"}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <button className="hero-go">
            <Search size={18} aria-hidden="true" /> Search
          </button>
        </form>
        <p className="hero-popular">
          <span>{shopping ? "Popular searches" : "Popular areas"}</span>
          {mode.popular.map((term) => (
            <Link key={term} to={destination(term)}>
              {term}
            </Link>
          ))}
        </p>
      </div>
    </section>
  );
}
