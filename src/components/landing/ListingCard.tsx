import { useState } from "react";
import { Link } from "react-router-dom";
import { BadgeCheck } from "lucide-react";
import { IMG, sizedImage } from "../../lib/imageSize";
import type { TileData } from "../Home/tileData";
import { calmTitle, periodLabel } from "./homeData";

export default function ListingCard({
  data,
  eager = false,
}: {
  data: TileData;
  /** Fetch the photo now, not when the card comes on screen. */
  eager?: boolean;
}) {
  const [broken, setBroken] = useState(false);
  const facts = [
    data.beds > 0 && `${data.beds} bed`,
    data.baths > 0 && `${data.baths} bath`,
    data.sqft && (/[a-z]/i.test(data.sqft) ? data.sqft : `${data.sqft} m²`),
  ].filter(Boolean);

  return (
    <Link className="card" to={data.href}>
      <div className="card-photo">
        {data.coverImage && !broken ? (
          <img
            src={sizedImage(data.coverImage, IMG.card)}
            alt=""
            loading={eager ? "eager" : "lazy"}
            onError={() => setBroken(true)}
          />
        ) : (
          <span>{broken ? "Photo unavailable" : "Photos coming"}</span>
        )}
      </div>
      <p className="card-price">
        {data.priceLabel}
        <small>{periodLabel(data.period)}</small>
      </p>
      <h3>{calmTitle(data.title)}</h3>
      <p className="card-meta">{data.location}</p>
      <p className="card-meta">
        {[data.typeLabel, ...facts].join(", ")}
        {data.verified && (
          <span className="card-verified">
            <BadgeCheck size={15} aria-hidden="true" /> Verified
          </span>
        )}
      </p>
    </Link>
  );
}

export function CardPlaceholders({ count }: { count: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        <div className="card is-waiting" key={index} aria-hidden="true">
          <div className="card-photo" />
          <p />
          <p />
        </div>
      ))}
    </>
  );
}
