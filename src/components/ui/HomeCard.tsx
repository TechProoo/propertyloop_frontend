// The listing card from the phone app: the photo fades into a light panel with
// the price, name, place and key facts.
import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ShieldCheck, Star } from "lucide-react";
import { IMG, sizedImage } from "../../lib/imageSize";
import type { TileData } from "../Home/tileData";
import { calmTitle } from "../landing/homeData";
import BookmarkButton from "./BookmarkButton";

/**
 * A listing picture that fills its box. Many covers are agents' flyers, so an
 * upright one keeps its top, where the headline is, and loses its foot instead.
 */
export function HomePhoto({
  src,
  width = IMG.card,
  eager = false,
  className = "",
}: {
  src?: string | null;
  width?: number;
  eager?: boolean;
  className?: string;
}) {
  const [upright, setUpright] = useState(false);
  const [broken, setBroken] = useState<string>();
  if (!src || broken === src)
    return (
      <span className={`grid place-items-center bg-surface-2 pb-24 text-sm font-medium text-ink-3 ${className}`}>
        {src ? "Photo unavailable" : "Photos coming"}
      </span>
    );
  return (
    <span className={`block overflow-hidden bg-surface-2 ${className}`}>
      <img
        src={sizedImage(src, width)}
        alt=""
        loading={eager ? "eager" : "lazy"}
        draggable={false}
        onLoad={(e) =>
          setUpright(e.currentTarget.naturalHeight > e.currentTarget.naturalWidth)
        }
        onError={() => setBroken(src)}
        className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] ${
          upright ? "origin-top object-top" : ""
        }`}
      />
    </span>
  );
}

/** "/year" and "yr" are both stored; show either as "/yr". */
function shortPeriod(period?: string | null) {
  const clean = period?.replace(/^[\s/]+/, "").trim().toLowerCase();
  if (!clean) return "";
  return (
    "/" +
    clean
      .replace(/years?/, "yr")
      .replace(/months?/, "mo")
      .replace(/weeks?/, "wk")
      .replace(/nights?/, "night")
  );
}

function Pill({ children, solid = false }: { children: ReactNode; solid?: boolean }) {
  return (
    <span
      className={`inline-flex h-7 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-[12.5px] font-medium text-ink ${
        solid ? "bg-white/95" : "border border-ink/10 bg-white/60"
      }`}
    >
      {children}
    </span>
  );
}

export default function HomeCard({
  data,
  rating,
  saveable = true,
  footer,
}: {
  data: TileData;
  rating?: number;
  /** Paid placements are not listings, so they can't be saved. */
  saveable?: boolean;
  footer?: ReactNode;
}) {
  const facts = [
    data.sqft && (/[a-z²]/i.test(data.sqft) ? data.sqft : `${data.sqft} m²`),
    data.beds > 0 && `${data.beds} bed${data.beds === 1 ? "" : "s"}`,
    data.baths > 0 && `${data.baths} bath${data.baths === 1 ? "" : "s"}`,
  ].filter(Boolean);
  const title = calmTitle(data.title);

  return (
    <article className="group relative isolate flex aspect-[1/1.06] min-w-0 flex-col justify-end overflow-hidden rounded-[30px] bg-[#efefec] transition-shadow duration-300 hover:shadow-[0_20px_44px_rgba(11,29,19,0.16)]">
      <HomePhoto src={data.coverImage} className="absolute inset-0 -z-10" />
      <span
        aria-hidden="true"
        className="absolute -inset-x-px -bottom-px -z-10 h-[62%] bg-linear-to-b from-[#f2f2ef]/0 via-[#f2f2ef]/90 via-50% to-[#f2f2ef]"
      />
      <span className="absolute right-4 top-4 z-10 flex gap-2">
        {saveable && <BookmarkButton id={data.id} type="property" />}
        <span
          aria-hidden="true"
          className="grid h-10 w-10 place-items-center rounded-full bg-stage text-white transition-colors duration-300 group-hover:bg-lime group-hover:text-stage"
        >
          <ArrowUpRight className="h-[18px] w-[18px]" />
        </span>
      </span>

      <div className="p-4 sm:p-5">
        <div className="flex flex-wrap gap-1.5">
          <Pill solid>
            <i className="h-1.5 w-1.5 rounded-full bg-stage" />
            {data.typeLabel}
          </Pill>
          {rating ? (
            <Pill solid>
              <Star className="h-3.5 w-3.5 fill-accent text-accent" aria-hidden="true" />
              {rating}
            </Pill>
          ) : null}
          {data.verified && (
            <Pill solid>
              <ShieldCheck className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              Verified
            </Pill>
          )}
        </div>
        <p className="mt-2.5 truncate text-[1.5rem] font-bold leading-8 tracking-[-0.02em] text-ink">
          {data.priceLabel}
          <span className="text-sm font-medium tracking-normal text-ink-2">
            {shortPeriod(data.period)}
          </span>
        </p>
        <h3 className="mt-0.5 truncate text-base font-semibold text-ink">
          {/* The link covers the whole card; the save button sits above it. */}
          <Link to={data.href} className="outline-none after:absolute after:inset-0 after:rounded-[30px] focus-visible:after:outline-3 focus-visible:after:-outline-offset-3 focus-visible:after:outline-primary">
            {title}
          </Link>
        </h3>
        <p className="mt-0.5 truncate text-sm font-medium text-ink-2">{data.location}</p>
        {facts.length > 0 && (
          <div className="mt-2.5 flex gap-1.5 overflow-hidden">
            {facts.map((fact) => (
              <Pill key={String(fact)}>{fact}</Pill>
            ))}
          </div>
        )}
        {footer && <div className="relative z-10 mt-3">{footer}</div>}
      </div>
    </article>
  );
}

export function HomeCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex aspect-[1/1.06] animate-pulse flex-col justify-end gap-3 rounded-[30px] bg-surface-2 p-5"
    >
      <i className="h-7 w-1/2 rounded-full bg-white/80" />
      <i className="h-4 w-3/4 rounded-full bg-white/80" />
      <i className="h-4 w-1/3 rounded-full bg-white/80" />
    </div>
  );
}
