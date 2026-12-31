import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import type { FeaturedProperty } from "../../api/services/featuredProperties";
import { featuredToTile } from "../Home/tileData";
import { HomePhoto } from "../ui/HomeCard";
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

/** A paid placement: the developer's flyer, shown whole, with its price below. */
export default function FeaturedCard({
  item,
  eager,
}: {
  item: FeaturedProperty;
  /** Fetch the flyer now, not when it slides on screen. */
  eager: boolean;
}) {
  const tile = featuredToTile(item);
  const { amount, terms } = priceOf(item);

  return (
    <Link className="flyer group" to={tile.href} data-stop>
      <HomePhoto
        src={tile.coverImage}
        width={960}
        eager={eager}
        className="absolute inset-0"
      />
      <div className="flyer-panel">
        <div>
          <p className="flyer-price">
            {amount} {terms && <small>{terms}</small>}
          </p>
          <h3>{calmTitle(item.title)}</h3>
          <p>
            {[tile.typeLabel, item.beds > 0 && `${item.beds} bed`, calmTitle(item.location)]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <span className="flyer-go" aria-hidden="true">
          <ArrowUpRight size={20} />
        </span>
      </div>
    </Link>
  );
}
