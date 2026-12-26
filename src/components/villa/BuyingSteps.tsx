import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const PINNED = "(prefers-reduced-motion: no-preference) and (min-height: 35rem)";

/** `d` strings are drawn in order, each as one pen stroke. */
const art = (...strokes: string[]): ReactNode =>
  strokes.map((d, index) => (
    <path key={d} d={d} pathLength={1} style={{ "--n": index } as React.CSSProperties} />
  ));

const STEPS = [
  {
    title: "Choose your home",
    text: "Two, three or five bedrooms. Tell us which one, and ask anything the listing leaves out.",
    art: art(
      "M20 250H380",
      "M50 250V130H170V250",
      "M170 250V95H270V250",
      "M270 130H350V250",
      "M38 130H182M160 95H280M270 130H362",
      "M80 250V175H115V250",
      "M200 215V135H240L252 215Z",
      "M295 165H328V205H295Z",
    ),
  },
  {
    title: "Inspect the site",
    text: "Pick a date and walk the estate with us. See the work under way and ask to see the Certificate of Occupancy.",
    art: art(
      "M20 255C90 235 150 268 220 248S330 240 380 252",
      "M200 215C150 160 130 130 130 100A70 70 0 0 1 270 100C270 130 250 160 200 215Z",
      "M172 118V92L200 70 228 92V118Z",
      "M192 118V100H208V118",
      "M60 238V205M60 205L88 214 60 223",
      "M330 240V200M330 200L358 209 330 218",
    ),
  },
  {
    title: "Pay the deposit",
    text: "₦5 million for a two or three-bedroom home, or ₦10 million for the waterfront villa. The price already includes all fees.",
    art: art(
      "M60 110H320V230H60Z",
      "M85 110V85H345V205H320",
      "M190 140A30 30 0 1 1 189.9 140",
      "M180 186V154L200 186V154M173 165H207M173 175H207",
      "M80 130H105M80 210H105M275 130H300M275 210H300",
    ),
  },
  {
    title: "Spread the balance",
    text: "Agree a payment plan that suits you, or ask us about the mortgage option.",
    art: art(
      "M80 80H320V250H80Z",
      "M80 120H320",
      "M130 62V96M270 62V96",
      "M140 120V250M200 120V250M260 120V250",
      "M80 163H320M80 206H320",
      "M98 141L108 151 124 132",
      "M158 141L168 151 184 132",
      "M218 141L228 151 244 132",
    ),
  },
  {
    title: "Collect your keys",
    text: "Your home is handed over once it is built and paid for. Ask for the current completion date at your inspection.",
    art: art(
      "M130 110A48 48 0 1 1 129.9 110",
      "M130 138A20 20 0 1 1 129.9 138",
      "M176 172L330 172 345 158 330 144 178 144",
      "M250 172V196H266V172M292 172V190H306V172",
      "M96 192L70 250M96 192L122 246",
      "M52 250H140",
    ),
  },
];

const LAST = STEPS.length - 1;
const smooth = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};

/**
 * The section holds still while a pill stretches from one numbered stop to the
 * next and each step's drawing inks itself in. With reduced motion, or on very
 * short screens, it is an ordinary list with the drawings finished.
 */
export default function BuyingSteps() {
  const section = useRef<HTMLElement>(null);
  const [pinned, setPinned] = useState(() => matchMedia(PINNED).matches);
  const [active, setActive] = useState(0);
  const trigger = useRef<ScrollTrigger>(undefined);

  useLayoutEffect(() => {
    const query = matchMedia(PINNED);
    const update = () => setPinned(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useLayoutEffect(() => {
    const outer = section.current;
    if (!pinned || !outer) return;
    const move = (progress: number) => {
      const at = progress * LAST;
      const from = Math.min(LAST - 1, Math.floor(at));
      const part = at - from;
      // The front edge leaves first and the back edge catches up, so the pill
      // stretches in between.
      const front = from + smooth((part - 0.25) / 0.35);
      const back = from + smooth((part - 0.4) / 0.35);
      outer.style.setProperty("--front", String(front / LAST));
      outer.style.setProperty("--back", String(back / LAST));
      setActive(Math.round((front + back) / 2));
    };
    move(0);
    const made = ScrollTrigger.create({
      trigger: outer,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => move(self.progress),
      onRefresh: (self) => move(self.progress),
    });
    trigger.current = made;
    return () => {
      made.kill();
      trigger.current = undefined;
    };
  }, [pinned]);

  function goTo(index: number) {
    const st = trigger.current;
    if (!st) return;
    window.scrollTo({
      top: st.start + ((st.end - st.start) * index) / LAST,
      behavior: "smooth",
    });
  }

  return (
    <section
      ref={section}
      className={pinned ? "vn-steps is-pinned" : "vn-steps"}
      aria-labelledby="vn-steps-title"
    >
      <div className="vn-steps-in wrap">
        <h2 id="vn-steps-title" className="display">
          How buying works
        </h2>
        {pinned && (
          <nav className="vn-track" aria-label="Buying steps">
            <svg width="0" height="0" aria-hidden="true">
              <filter id="vn-goo" x="-20%" y="-150%" width="140%" height="400%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="7" />
                <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9" />
              </filter>
            </svg>
            <div className="vn-ruler" aria-hidden="true" />
            <div className="vn-goo" aria-hidden="true">
              {STEPS.map((step, index) => (
                <i key={step.title} style={{ left: `${(index / LAST) * 100}%` }} />
              ))}
              <b />
            </div>
            <ol>
              {STEPS.map((step, index) => (
                <li key={step.title} style={{ left: `${(index / LAST) * 100}%` }}>
                  <button
                    type="button"
                    aria-current={index === active ? "step" : undefined}
                    aria-label={`Step ${index + 1}: ${step.title}`}
                    onClick={() => goTo(index)}
                  >
                    {index + 1}
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        )}
        <ol className="vn-panels">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className={!pinned || index === active ? "is-on" : undefined}
            >
              <div>
                {!pinned && <span className="vn-number">{index + 1}</span>}
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
              <svg viewBox="0 0 400 290" aria-hidden="true">
                {step.art}
              </svg>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
