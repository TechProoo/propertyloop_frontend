import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowRight } from "lucide-react";
import featuredPropertiesService from "../../api/services/featuredProperties";
import { useLoad } from "./homeData";
import FeaturedHouse from "./FeaturedHouse";

gsap.registerPlugin(ScrollTrigger);

/** How many pass by before "View more". The rest are on /featured. */
const SHOWN = 8;

/** Scrolling needed per pixel of sideways movement; under 1 keeps it brisk. */
const PACE = 0.6;

/** Pinned scrolling needs motion to be welcome and room for a whole card. */
const PINNED = "(prefers-reduced-motion: no-preference) and (min-height: 35rem)";

const loadPlacements = () => featuredPropertiesService.listActive();

/**
 * Paid placements. The section holds still while scrolling down moves the row
 * sideways, ending on "View more". Where that does not suit (reduced motion,
 * very short screens) the row is an ordinary sideways scroller.
 */
export default function Featured() {
  const { loading, data: placements = [] } = useLoad(loadPlacements);
  const section = useRef<HTMLElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const drag = useRef<number | undefined>(undefined);
  const [pinned, setPinned] = useState(() => matchMedia(PINNED).matches);
  const [near, setNear] = useState(false);
  const ready = !loading && placements.length > 0;

  useLayoutEffect(() => {
    const query = matchMedia(PINNED);
    const update = () => setPinned(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useLayoutEffect(() => {
    const outer = section.current;
    const frame = view.current;
    const track = row.current;
    if (!ready || !pinned || !outer || !frame || !track) return;

    const travel = () => Math.max(0, track.scrollWidth - frame.clientWidth);
    const measure = () =>
      outer.style.setProperty("--travel", `${travel() * PACE}px`);
    measure();
    // The row widens as flyers load, since each keeps its own proportions.
    const watcher = new ResizeObserver(measure);
    watcher.observe(frame);
    watcher.observe(track);

    const tween = gsap.to(track, {
      x: () => -travel(),
      ease: "none",
      scrollTrigger: {
        trigger: outer,
        start: () => `top top+=${barHeight()}`,
        end: () => `+=${travel() * PACE}`,
        scrub: true,
        invalidateOnRefresh: true,
      },
    });
    return () => {
      watcher.disconnect();
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.set(track, { clearProps: "transform" });
      outer.style.removeProperty("--travel");
    };
  }, [ready, pinned]);

  // Cards waiting off to the side are clipped, so lazy loading would only start
  // once they slid in. Fetch them all when the section is a screen away.
  useLayoutEffect(() => {
    if (!ready || !section.current) return;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        watcher.disconnect();
      },
      { rootMargin: "100% 0px" },
    );
    watcher.observe(section.current);
    return () => watcher.disconnect();
  }, [ready]);

  if (!loading && placements.length === 0) return null;

  function move(direction: 1 | -1) {
    const distance = direction * (view.current?.clientWidth ?? 0) * 0.7;
    if (pinned) window.scrollBy({ top: distance * PACE, behavior: "smooth" });
    else view.current?.scrollBy({ left: distance });
  }

  /** Tabbing to a card that is off to the side brings it into view. */
  function reveal(target: HTMLElement) {
    const outer = section.current;
    const frame = view.current;
    const card = target.closest<HTMLElement>("[data-stop]");
    if (!pinned || !outer || !frame || !card) return;
    if (!target.matches(":focus-visible")) return;
    const box = card.getBoundingClientRect();
    if (box.left >= 0 && box.right <= frame.clientWidth) return;
    const start =
      outer.getBoundingClientRect().top + window.scrollY - barHeight();
    window.scrollTo({ top: start + Math.max(0, card.offsetLeft - 24) * PACE });
  }

  return (
    <section
      ref={section}
      className={pinned ? "featured is-pinned" : "featured"}
      aria-labelledby="featured-title"
    >
      <div className="featured-in">
        <div className="wrap head">
          <h2 id="featured-title" className="display" data-lines>
            Featured properties
          </h2>
          <div className="featured-tools">
            <button aria-label="Previous properties" onClick={() => move(-1)}>
              <ArrowLeft size={20} />
            </button>
            <button aria-label="Next properties" onClick={() => move(1)}>
              <ArrowRight size={20} />
            </button>
          </div>
        </div>
        <div
          className="featured-view hide-scrollbar"
          ref={view}
          onFocus={(event) => reveal(event.target)}
          // A sideways swipe should move the row too while it is pinned.
          onPointerDown={(event) => {
            if (pinned && event.pointerType === "touch")
              drag.current = event.clientX;
          }}
          onPointerMove={(event) => {
            if (drag.current === undefined) return;
            window.scrollBy(0, (drag.current - event.clientX) * PACE);
            drag.current = event.clientX;
          }}
          onPointerUp={() => (drag.current = undefined)}
          onPointerCancel={() => (drag.current = undefined)}
        >
          <div className="featured-row" ref={row}>
            {loading ? (
              Array.from({ length: 3 }, (_, index) => (
                <div className="house is-waiting" key={index} aria-hidden="true">
                  <div className="house-flyer" />
                  <div className="house-roof" />
                  <div className="house-front" />
                </div>
              ))
            ) : (
              <>
                {placements.slice(0, SHOWN).map((item) => (
                  <FeaturedHouse key={item.id} item={item} eager={near} />
                ))}
                <Link className="featured-more" to="/featured" data-stop>
                  <span className="house-roof" aria-hidden="true" />
                  <span className="house-front">
                    <b>View more</b>
                    <span>See all {placements.length} featured properties</span>
                    <span className="house-door" aria-hidden="true">
                      <i>
                        <ArrowRight size={28} />
                      </i>
                    </span>
                  </span>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function barHeight() {
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue("--dl-bar-h")
    .trim();
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  return (parseFloat(value) || 0) * (value.endsWith("rem") ? rem : 1);
}
