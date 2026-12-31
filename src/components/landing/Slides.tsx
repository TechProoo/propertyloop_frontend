import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import type { Listing } from "../../api/types";
import { HOME_SLIDES } from "../../config/homepage";
import { sizedImage } from "../../lib/imageSize";
import { listingToTile } from "../Home/tileData";
import { periodLabel, recentListings, useLoad } from "./homeData";

interface Slide {
  home: Listing;
  photo: string;
}

const area = (home: Listing) => home.location.split(",")[0].trim();

async function chooseSlides(): Promise<Slide[]> {
  const homes = (await recentListings()).filter(
    (home) => home.status === "ACTIVE",
  );
  const slides: Slide[] = [];
  for (const pick of HOME_SLIDES) {
    const home = homes.find((item) => item.id === pick.id);
    const photo = home?.images[pick.photo] ?? home?.coverImage;
    if (home && photo) slides.push({ home, photo });
  }
  // Fill any gap with a well-photographed home from an area not shown yet. The
  // second picture is used because covers are often flyers.
  for (const home of homes) {
    if (slides.length >= HOME_SLIDES.length) break;
    if (home.beds < 1 || home.images.length < 5 || !area(home)) continue;
    if (slides.some((slide) => area(slide.home) === area(home))) continue;
    slides.push({ home, photo: home.images[1] });
  }
  return slides;
}

function describe(home: Listing) {
  const kind = /apartment/i.test(home.propertyType)
    ? "home"
    : home.propertyType.toLowerCase();
  return home.beds > 0 ? `${home.beds}-bedroom ${kind}` : home.propertyType;
}

export default function Slides() {
  const { loading, data: slides = [] } = useLoad(chooseSlides);
  if (!loading && slides.length === 0) return null;

  return (
    <section className="slides" aria-labelledby="slides-title">
      <div className="slides-head wrap">
        <h2 id="slides-title" className="display" data-lines>
          Homes worth a <em>closer look</em>
        </h2>
      </div>
      {loading ? (
        <div className="slide" role="status">
          <span className="sr-only">Loading homes</span>
        </div>
      ) : (
        slides.map(({ home, photo }) => (
          <article className="slide" key={home.id}>
            <Link to={`/property/${home.id}`}>
              <div className="slide-words">
                <p>{listingToTile(home).typeLabel}</p>
                <div>
                  <h3>{area(home)}</h3>
                  <dl>
                    <div>
                      <dt className="sr-only">Home</dt>
                      <dd>{describe(home)}</dd>
                    </div>
                    <div>
                      <dt className="sr-only">Price</dt>
                      <dd>
                        {home.priceLabel}
                        {periodLabel(home.period)}
                      </dd>
                    </div>
                  </dl>
                  <span className="go">
                    View this home <ArrowUpRight size={18} aria-hidden="true" />
                  </span>
                </div>
              </div>
              <div className="slide-photo">
                <img src={sizedImage(photo, 1280)} alt={home.title} loading="lazy" />
              </div>
            </Link>
          </article>
        ))
      )}
    </section>
  );
}
