import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import featuredPropertiesService from "../../api/services/featuredProperties";
import listingsService from "../../api/services/listings";
import type { FeaturedProperty } from "../../api/services/featuredProperties";
import { featuredToTile, listingToTile } from "../Home/tileData";
import { useLoad } from "./homeData";
import ListingCard, { CardPlaceholders } from "./ListingCard";

const loadPlacements = () => featuredPropertiesService.listActive();

/**
 * Many placements were saved with only the terms ("outright", "/Year") in the
 * price label and the amount in priceNaira. Show both.
 */
function placementTile(item: FeaturedProperty) {
  const tile = featuredToTile(item);
  if (tile.priceLabel.includes("₦") || !(item.priceNaira > 0)) return tile;
  const amount = `₦${item.priceNaira.toLocaleString("en-NG")}`;
  return {
    ...tile,
    priceLabel: `${amount} ${tile.priceLabel.trim().toLowerCase()}`,
  };
}

/** Paid placements. Every active one is shown. */
export function Featured() {
  const { loading, data: placements = [] } = useLoad(loadPlacements);
  const track = useRef<HTMLDivElement>(null);
  if (!loading && placements.length === 0) return null;

  function move(direction: 1 | -1) {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.current?.scrollBy({
      left: direction * track.current.clientWidth * 0.8,
      behavior: still ? "auto" : "smooth",
    });
  }

  return (
    <section className="featured" aria-labelledby="featured-title">
      <div className="wrap head">
        <h2 id="featured-title" className="display" data-lines>
          Featured properties
        </h2>
        <div className="featured-tools">
          <Link className="go" to="/featured">
            View all <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
          <button aria-label="Previous properties" onClick={() => move(-1)}>
            <ArrowLeft size={20} />
          </button>
          <button aria-label="Next properties" onClick={() => move(1)}>
            <ArrowRight size={20} />
          </button>
        </div>
      </div>
      <div className="featured-track hide-scrollbar" ref={track}>
        {loading ? (
          <CardPlaceholders count={4} />
        ) : (
          placements.map((item) => (
            <ListingCard key={item.id} data={placementTile(item)} />
          ))
        )}
      </div>
    </section>
  );
}

const newest = (ownership: "HOUSE" | "AGENT_OWN") => () =>
  listingsService
    .list({ ownership, limit: 8, sort: "newest" })
    .then((page) => page.items);

const SOURCES = [
  { label: "From PropertyLoop", load: newest("HOUSE") },
  { label: "From agents", load: newest("AGENT_OWN") },
];

export function NewlyListed() {
  const [source, setSource] = useState(SOURCES[0]);
  const { loading, failed, data: homes = [], retry } = useLoad(source.load);

  return (
    <section className="wrap newest" aria-labelledby="newest-title">
      <div className="head">
        <h2 id="newest-title" className="display" data-lines>
          Newly listed
        </h2>
        <div className="newest-tools">
          <div className="tabs" role="group" aria-label="Who listed the home">
            {SOURCES.map((item) => (
              <button
                key={item.label}
                aria-pressed={item === source}
                onClick={() => setSource(item)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <Link className="go" to="/buy">
            Browse all homes <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>
      {failed ? (
        <div className="notice" role="alert">
          <p>These homes could not be loaded.</p>
          <button className="button" onClick={retry}>
            Try again
          </button>
        </div>
      ) : !loading && homes.length === 0 ? (
        <p className="notice">Nothing new here yet. Try the other list.</p>
      ) : (
        <div className="grid-cards" aria-busy={loading}>
          {loading ? (
            <CardPlaceholders count={8} />
          ) : (
            homes.map((home) => (
              <ListingCard key={home.id} data={listingToTile(home)} />
            ))
          )}
        </div>
      )}
    </section>
  );
}
