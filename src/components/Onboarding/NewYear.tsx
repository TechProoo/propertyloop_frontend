// The New Year sign-up page (propertyloop.ng/2027): the usual form under one of
// the Villa Nova homes at night, with gold fireworks going up behind its roof.
import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import type { UserRole } from "../../Pages/Onboarding";
import { PRODUCT_MARKETPLACE } from "../../config/features";
import Logo from "../../assets/logo_lockup.webp";
import House from "../../assets/villa-nova/night.webp";

/** Gold, champagne and a little white, as r,g,b. */
const COLOURS = ["255,196,104", "255,226,170", "255,244,222"];
/** How long new fireworks keep going up, in seconds. */
const SHOW = 16;
const SPARKS = 110;

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  colour: string;
}

/** Fills its parent. Stops by itself; a still picture when motion is reduced. */
function Fireworks() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext("2d");
    if (!canvas || !g) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    let W = 0;
    let H = 0;
    const size = () => {
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = W * ratio;
      canvas.height = H * ratio;
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    size();

    let sparks: Spark[] = [];
    const burst = (x: number, y: number, reach: number, colour: string) => {
      for (let i = 0; i < SPARKS; i++) {
        const angle = Math.random() * Math.PI * 2;
        // Most of them near the edge, as in a round shell.
        const speed = reach * Math.sqrt(0.12 + Math.random() * 0.88);
        sparks.push({
          // Starting a little apart keeps the middle from burning white.
          x: x + Math.cos(angle) * speed * 0.07,
          y: y + Math.sin(angle) * speed * 0.07,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          age: 0,
          life: 1.3 + Math.random() * 1.3,
          colour,
        });
      }
    };
    /** Each spark leaves a thin line that fades behind it. */
    const step = (dt: number, fade: number) => {
      g.globalCompositeOperation = "destination-out";
      g.fillStyle = `rgba(0,0,0,${fade})`;
      g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = "lighter";
      g.lineWidth = 1.1;
      for (const s of sparks) {
        const { x, y } = s;
        s.age += dt;
        s.vx *= 1 - 1.7 * dt;
        s.vy = s.vy * (1 - 1.7 * dt) + 30 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        g.strokeStyle = `rgba(${s.colour},${Math.max(0, 1 - s.age / s.life)})`;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(s.x, s.y);
        g.stroke();
      }
      sparks = sparks.filter((s) => s.age < s.life);
    };
    const reach = () => Math.min(W * 0.36, 250);

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const still = () => {
        size();
        sparks = [];
        burst(W * 0.13, H * 0.36, reach(), COLOURS[0]);
        burst(W * 0.87, H * 0.3, reach() * 0.9, COLOURS[1]);
        for (let i = 0; i < 48; i++) step(1 / 60, 0.012);
      };
      still();
      addEventListener("resize", still);
      return () => removeEventListener("resize", still);
    }

    let frame = 0;
    let last = 0;
    let time = 0;
    let next = 0.4;
    let count = 0;
    const loop = (now: number) => {
      const dt = Math.min((now - (last || now)) / 1000, 0.05);
      last = now;
      time += dt;
      if (time > next && time < SHOW) {
        burst(
          W * (count % 2 ? 0.76 + Math.random() * 0.18 : 0.06 + Math.random() * 0.18),
          H * (0.1 + Math.random() * 0.22),
          reach() * (0.55 + Math.random() * 0.45),
          COLOURS[count % COLOURS.length],
        );
        count++;
        next = time + 0.8 + Math.random() * 0.9;
      }
      step(dt, 1 - Math.exp(-3.4 * dt));
      if (time < SHOW || sparks.length) frame = requestAnimationFrame(loop);
      else g.clearRect(0, 0, W, H);
    };
    frame = requestAnimationFrame(loop);
    addEventListener("resize", size);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("resize", size);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="absolute inset-0 h-full w-full pointer-events-none" />;
}

export function NewYearHero() {
  return (
    <header className="relative overflow-hidden bg-[#0a1711] text-white text-center px-5 pt-6">
      <Fireworks />
      <div className="relative z-10">
        <a href="/" className="inline-block">
          <img src={Logo} alt="PropertyLoop home" className="h-10 w-auto" />
        </a>
        <h1 className="mt-6 font-display">
          <span className="block text-xl sm:text-2xl text-[#f6ead0]">Happy New Year</span>
          <span className="block mt-1 leading-none tracking-[-0.03em] text-[min(31vw,11rem)] pb-[0.04em] bg-linear-to-b from-[#fff6e0] via-[#f1d294] to-[#b98a3e] bg-clip-text text-transparent">
            2027
          </span>
        </h1>
        <p className="mt-4 mx-auto max-w-[19rem] sm:max-w-md text-base sm:text-lg leading-snug text-white/80 text-balance">
          Join PropertyLoop to find a home, list homes or sell home items.
        </p>
        <p className="mt-4 text-sm sm:text-base text-white/80">
          Agents pay <b className="font-bold text-[#f7dca4]">₦5,000 a month</b>, not{" "}
          <s className="text-white/60">₦50,000</s>. Buyers and sellers pay ₦5,000 a month too.
        </p>
      </div>
      {/* Between the words and the form on phones; on wide screens it stays along
          the bottom of the window, behind the form. */}
      <img
        src={House}
        alt=""
        width={1600}
        height={617}
        className="relative block -mx-5 -mt-1 w-[calc(100%+2.5rem)] max-w-none h-64 object-cover object-[39%_100%] lg:fixed lg:inset-x-0 lg:bottom-0 lg:m-0 lg:w-full lg:h-[min(56vh,39vw)] lg:object-bottom [mask-image:linear-gradient(transparent,#000_34%)]"
      />
      <div aria-hidden="true" className="lg:hidden absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-[#0a1711] to-transparent" />
    </header>
  );
}

const CHOICES: { role: UserRole; label: string }[] = [
  { role: "buyer", label: "Buy or rent" },
  { role: "agent", label: "Agent" },
  ...(PRODUCT_MARKETPLACE ? [{ role: "vendor" as const, label: "Sell items" }] : []),
];

/** Who is joining, on the form itself, so nobody passes a page to say so. */
export function RoleTabs({ role, onPick }: { role: UserRole | null; onPick: (role: UserRole) => void }) {
  return (
    <div role="group" aria-label="I am joining to" className="flex rounded-2xl bg-tile p-1">
      {CHOICES.map((c) => {
        const on = c.role === role;
        return (
          <button
            key={c.role}
            type="button"
            aria-pressed={on}
            onClick={() => onPick(c.role)}
            className="relative flex-1 h-11 rounded-xl font-heading font-semibold text-[13px] sm:text-sm whitespace-nowrap"
          >
            {on && (
              <motion.span
                layoutId="ny-role"
                className="absolute inset-0 rounded-xl bg-stage"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            <span className={`relative transition-colors ${on ? "text-white" : "text-ink-2"}`}>{c.label}</span>
          </button>
        );
      })}
    </div>
  );
}
