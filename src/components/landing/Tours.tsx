import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Play } from "lucide-react";
import { sizedImage } from "../../lib/imageSize";
import { listingToTile } from "../Home/tileData";
import { calmTitle, periodLabel, recentListings, useLoad } from "./homeData";

const loadTours = async () => {
  const filmed = (await recentListings()).filter(
    (home) =>
      home.videoUrl && home.status !== "SOLD" && home.status !== "RENTED",
  );
  // Homes first: a walk-through says more about a house than about a plot,
  // and some titles name the paperwork rather than the property.
  const rank = (home: (typeof filmed)[number]) =>
    (home.beds > 0 ? 0 : 2) + (/bed/i.test(home.title) ? 0 : 1);
  return [...filmed].sort((a, b) => rank(a) - rank(b)).slice(0, 3);
};

export default function Tours() {
  const { loading, data: homes = [] } = useLoad(loadTours);
  const [chosen, setChosen] = useState(0);
  const [playing, setPlaying] = useState(false);
  const home = homes[chosen];
  if (!loading && !home) return null;

  const embedded = /youtu|vimeo/.test(home?.videoUrl ?? "");

  return (
    <section className="tours" aria-labelledby="tours-title">
      <div className="wrap tours-in">
        <div className="tours-screen">
          {home && playing ? (
            embedded ? (
              <iframe
                key={home.id}
                src={`${home.videoUrl}?autoplay=1`}
                title={`Video tour: ${home.title}`}
                allow="autoplay; encrypted-media"
                allowFullScreen
              />
            ) : (
              <video
                key={home.id}
                src={home.videoUrl ?? undefined}
                aria-label={`Video tour: ${home.title}`}
                autoPlay
                controls
                playsInline
              />
            )
          ) : (
            home && (
              <button onClick={() => setPlaying(true)}>
                <img
                  src={sizedImage(home.coverImage, 960)}
                  alt=""
                  loading="lazy"
                />
                <span>
                  <Play size={20} fill="currentColor" aria-hidden="true" /> Play
                  the tour
                </span>
              </button>
            )
          )}
        </div>
        <div className="tours-words">
          <h2 id="tours-title" className="display" data-lines>
            Walk through <em>before you visit</em>
          </h2>
          <ul className="rows">
            {homes.map((item, index) => (
              <li key={item.id}>
                <button
                  aria-pressed={index === chosen}
                  onClick={() => {
                    setChosen(index);
                    setPlaying(true);
                  }}
                >
                  <span>
                    <b>{calmTitle(item.title)}</b>
                    {item.location}
                  </span>
                  <span>
                    {item.priceLabel}
                    {periodLabel(item.period)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="tours-links">
            {home && (
              <Link className="go" to={listingToTile(home).href}>
                View this property <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
            )}
            <Link className="go" to="/video-tours">
              All video tours <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
