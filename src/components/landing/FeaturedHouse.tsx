import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { FeaturedProperty } from "../../api/services/featuredProperties";
import { sizedImage } from "../../lib/imageSize";
import { featuredToTile } from "../Home/tileData";
import { calmTitle } from "./homeData";

/**
 * Many placements were saved with only the terms ("outright", "/Year") in the
 * price label and the amount in priceNaira, so take each from where it is.
 */
function priceOf(item: FeaturedProperty) {
  const label = item.priceLabel.trim();
  const stated = label.match(/^(₦\s?[\d.,]+\s?(?:[MBK]\b)?)\s*(.*)$/i);
  if (stated) return { amount: stated[1].trim(), terms: stated[2] };
  if (item.priceNaira > 0)
    return {
      amount: `₦${item.priceNaira.toLocaleString("en-NG")}`,
      terms: label.toLowerCase(),
    };
  return { amount: label, terms: "" };
}

/**
 * A paid placement: the developer's flyer, uncropped, next to a house with the
 * gold roof from the PropertyLoop logo. The door is the way in.
 */
export default function FeaturedHouse({
  item,
  eager,
}: {
  item: FeaturedProperty;
  /** Fetch the flyer now, not when it slides on screen. */
  eager: boolean;
}) {
  const [broken, setBroken] = useState(false);
  const tile = featuredToTile(item);
  const { amount, terms } = priceOf(item);
  const facts = [
    item.beds > 0 && `${item.beds} bed`,
    item.baths > 0 && `${item.baths} bath`,
    item.sqft && (/[a-z]/i.test(item.sqft) ? item.sqft : `${item.sqft} m²`),
  ].filter(Boolean);

  return (
    <Link className="house" to={tile.href} data-stop>
      <div className="house-flyer">
        {tile.coverImage && !broken ? (
          <img
            src={sizedImage(tile.coverImage, 960)}
            alt=""
            loading={eager ? "eager" : "lazy"}
            draggable={false}
            onError={() => setBroken(true)}
          />
        ) : (
          <span>{broken ? "Photo unavailable" : "Photos coming"}</span>
        )}
      </div>
      <div className="house-roof" aria-hidden="true" />
      <div className="house-front">
        <h3>{calmTitle(item.title)}</h3>
        <p className="house-place">{calmTitle(item.location)}</p>
        <p className="house-price">
          {amount} {terms && <small>{terms}</small>}
        </p>
        <div className="house-foot">
          <p>{facts.length > 0 ? facts.join(", ") : tile.typeLabel}</p>
          <span className="house-door" aria-hidden="true">
            <i>
              <ArrowRight size={22} />
            </i>
          </span>
        </div>
      </div>
    </Link>
  );
}
