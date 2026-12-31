// The phone app's deck: a stack of homes to flick through. The heart saves,
// the cross moves on, the arrow brings the last one back.
import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, MapPin, Undo2, X } from "lucide-react";
import type { Listing } from "../../api/types";
import { listingToTile } from "../Home/tileData";
import BookmarkButton from "../ui/BookmarkButton";
import { HomePhoto } from "../ui/HomeCard";
import { calmTitle, periodLabel, recentListings, useLoad } from "./homeData";

const SHOWN = 10;

/** The newest homes with a picture, no more than two from any one agent. */
async function loadDeck(): Promise<Listing[]> {
  const perAgent = new Map<string, number>();
  return (await recentListings())
    .filter((home) => {
      if (home.status !== "ACTIVE" || !home.coverImage) return false;
      const agent = home.agent?.id ?? home.id;
      const already = perAgent.get(agent) ?? 0;
      perAgent.set(agent, already + 1);
      return already < 2;
    })
    .slice(0, SHOWN);
}

/** How the cards behind the top one lean. */
const LEAN = [
  { rotate: -3, x: 0, y: 0, scale: 1 },
  { rotate: 3.5, x: 14, y: 8, scale: 0.97 },
  { rotate: 7.5, x: 26, y: 18, scale: 0.94 },
];

const round =
  "grid h-14 w-14 place-items-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/20 active:scale-95 disabled:opacity-40";

export default function Deck() {
  const { loading, data: homes = [] } = useLoad(loadDeck);
  const [at, setAt] = useState(0);
  const [way, setWay] = useState(-1);
  const still = useReducedMotion();

  if (!loading && homes.length === 0) return null;
  const go = (direction: number) => {
    setWay(direction);
    setAt((n) => n + 1);
  };
  const stack = homes.length
    ? Array.from({ length: Math.min(3, homes.length) }, (_, i) => ({
        home: homes[(at + i) % homes.length],
        key: at + i,
        depth: i,
      }))
    : [];
  const top = stack[0]?.home;

  return (
    <div className="deck" role="group" aria-label="New homes" aria-busy={loading}>
      <div className="deck-cards">
        {loading && <div className="deck-card animate-pulse" style={{ rotate: "-3deg" }} />}
        <AnimatePresence initial={false} custom={way}>
          {[...stack].reverse().map(({ home, key, depth }) => (
            <motion.div
              key={key}
              className="deck-card group"
              style={{ zIndex: 3 - depth }}
              custom={way}
              initial={{ opacity: 0, ...LEAN[2], scale: 0.9 }}
              animate={{ opacity: 1, ...LEAN[depth] }}
              exit={still ? { opacity: 0 } : "gone"}
              variants={{
                gone: (direction: number) => ({
                  x: direction * 520,
                  rotate: direction * 18,
                  opacity: 0,
                  transition: { duration: 0.38, ease: "easeIn" },
                }),
              }}
              transition={{ type: "spring", stiffness: 210, damping: 24 }}
              drag={depth === 0 && homes.length > 1 ? "x" : false}
              dragSnapToOrigin
              dragElastic={0.8}
              dragConstraints={{ left: 0, right: 0 }}
              onDragEnd={(_, info) => {
                if (Math.abs(info.offset.x) > 110 || Math.abs(info.velocity.x) > 650)
                  go(info.offset.x > 0 ? 1 : -1);
              }}
              aria-hidden={depth > 0}
              inert={depth > 0}
            >
              <HomePhoto src={home.coverImage} eager width={960} className="absolute inset-0" />
              <span className="deck-place">
                <MapPin className="h-4 w-4 text-lime" aria-hidden="true" />
                <span className="truncate">{home.location.split(",")[0]}</span>
              </span>
              <Link to={`/property/${home.id}`} className="deck-panel" draggable={false}>
                <span className="min-w-0 flex-1">
                  <small>
                    <i /> {listingToTile(home).typeLabel} · {home.propertyType}
                  </small>
                  <b>
                    {home.priceLabel}
                    <em>{periodLabel(home.period)}</em>
                  </b>
                  <span className="block truncate text-sm text-white/80">{calmTitle(home.title)}</span>
                </span>
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-lime text-stage transition-transform group-hover:scale-105">
                  <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
                </span>
              </Link>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <div className="deck-tools">
        <button type="button" className={round} disabled={homes.length < 2} onClick={() => go(-1)} aria-label="Next home">
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
        {top && (
          <BookmarkButton
            id={top.id}
            type="property"
            className="h-[4.5rem]! w-[4.5rem]! bg-lime! text-stage! shadow-[0_0_36px_rgba(163,230,53,0.35)] active:scale-95 [&_svg]:h-7! [&_svg]:w-7!"
          />
        )}
        <button
          type="button"
          className={round}
          disabled={at === 0}
          onClick={() => setAt((n) => Math.max(0, n - 1))}
          aria-label="Bring back the last home"
        >
          <Undo2 className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
