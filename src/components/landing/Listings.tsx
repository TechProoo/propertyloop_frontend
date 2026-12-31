import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import listingsService from "../../api/services/listings";
import { listingToTile } from "../Home/tileData";
import { useLoad } from "./homeData";
import HomeCard, { HomeCardSkeleton } from "../ui/HomeCard";

const newest = (ownership: "HOUSE" | "AGENT_OWN") => () =>
  listingsService
    .list({ ownership, limit: 6, sort: "newest" })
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
          Newly <em>listed</em>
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
        <div className="homes-grid" aria-busy={loading}>
          {loading ? (
            Array.from({ length: 6 }, (_, i) => <HomeCardSkeleton key={i} />)
          ) : (
            homes.map((home) => (
              <HomeCard key={home.id} data={listingToTile(home)} rating={home.rating} />
            ))
          )}
        </div>
      )}
    </section>
  );
}
