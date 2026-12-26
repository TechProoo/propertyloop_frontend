import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  {
    title: "Search",
    text: "Homes to buy, rent or book by the night, listed by PropertyLoop and by agents across Nigeria.",
  },
  {
    title: "See it",
    text: "Watch the video tour where there is one, message the agent, then schedule a viewing.",
  },
  {
    title: "Make an offer",
    text: "Send your offer from the listing and agree the terms in the same conversation.",
  },
  {
    title: "Keep the record",
    text: "The home has a logbook, so its sales, rentals and repairs stay on record after you move in.",
  },
];

/** The vine from the PropertyLoop logo climbs beside the steps as you scroll. */
export default function Steps() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        gsap.fromTo(
          ".steps-vine i",
          { clipPath: "inset(0 0 100% 0)" },
          {
            clipPath: "inset(0 0 0% 0)",
            ease: "none",
            scrollTrigger: {
              trigger: ".steps-list",
              start: "top 75%",
              end: "bottom 60%",
              scrub: 0.4,
            },
          },
        );
      },
      root,
    );
    return () => media.revert();
  }, []);

  return (
    <section ref={root} className="steps wrap" aria-labelledby="steps-title">
      <div className="steps-head">
        <h2 id="steps-title" className="display" data-lines>
          From first search to your own front door
        </h2>
        <Link className="go" to="/how-it-works">
          How PropertyLoop works <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
      </div>
      <div className="steps-body">
        <div className="steps-vine" aria-hidden="true">
          <i />
        </div>
        <ol className="steps-list">
          {STEPS.map((step, index) => (
            <li key={step.title}>
              <span aria-hidden="true">{index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
