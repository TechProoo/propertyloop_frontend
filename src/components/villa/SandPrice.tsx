import { useEffect, useRef } from "react";

const FALL = 520;
const RISE = 900;
const STAGGER = 620;

interface Grain {
  x: number;
  y: number;
  /** Where this move began, the spot in the heap, and where it ends. */
  fromX: number;
  fromY: number;
  heapX: number;
  heapY: number;
  toX: number;
  toY: number;
  wait: number;
  arc: number;
  size: number;
  shade: number;
}

const SHADES = ["#e9bf74", "#d9a24c", "#f6dfb3"];
const ease = (t: number) => 1 - (1 - t) ** 3;
const clamp = (t: number) => Math.min(1, Math.max(0, t));

/** Points that spell `text` across the canvas, about `gap` pixels apart. */
function spell(text: string, width: number, height: number, gap: number) {
  const sheet = document.createElement("canvas");
  sheet.width = width;
  sheet.height = height;
  const pen = sheet.getContext("2d", { willReadFrequently: true });
  if (!pen) return [];
  const font = (size: number) => `700 ${size}px "Libre Franklin", sans-serif`;
  pen.font = font(100);
  const size = Math.min(
    (width * 0.9 * 100) / pen.measureText(text).width,
    height * 0.52,
  );
  pen.font = font(size);
  pen.textAlign = "center";
  pen.textBaseline = "alphabetic";
  pen.fillText(text, width / 2, height * 0.34 + size * 0.36);
  const ink = pen.getImageData(0, 0, width, height).data;
  const points: [number, number][] = [];
  for (let y = 0; y < height; y += gap)
    for (let x = 0; x < width; x += gap)
      if (ink[(Math.floor(y) * width + Math.floor(x)) * 4 + 3] > 120)
        points.push([x, y]);
  return points;
}

/**
 * A price written in sand. When it changes, the grains drop into a heap and
 * stream back up into the new figure. The canvas is decoration: the caller
 * prints the same price as text.
 */
export default function SandPrice({ text }: { text: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const change = useRef<(text: string) => void>(undefined);
  const latest = useRef(text);

  useEffect(() => {
    latest.current = text;
    change.current?.(text);
  }, [text]);

  useEffect(() => {
    const element = canvas.current;
    const pen = element?.getContext("2d");
    if (!element || !pen) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let grains: Grain[] = [];
    let began = 0;
    let frame = 0;
    let seen = false;
    let live = true;

    const heapSpot = (): [number, number] => {
      // Two rolls averaged, so the heap is highest in the middle.
      const across = (Math.random() + Math.random()) / 2;
      const slope = 1 - Math.abs(across - 0.5) * 2;
      const top = height * 0.24 * slope ** 1.3;
      return [width * (0.04 + across * 0.92), height - Math.random() * top - 1];
    };

    const draw = () => {
      pen.clearRect(0, 0, width, height);
      SHADES.forEach((colour, shade) => {
        pen.fillStyle = colour;
        for (const g of grains)
          if (g.shade === shade) pen.fillRect(g.x, g.y, g.size, g.size);
      });
    };

    const step = (now: number) => {
      const time = now - began;
      for (const g of grains) {
        if (time < FALL) {
          const t = clamp(time / FALL);
          g.x = g.fromX + (g.heapX - g.fromX) * t;
          g.y = g.fromY + (g.heapY - g.fromY) * t * t;
        } else {
          const t = ease(clamp((time - FALL - g.wait) / RISE));
          g.x = g.heapX + (g.toX - g.heapX) * t;
          g.y =
            g.heapY + (g.toY - g.heapY) * t - Math.sin(t * Math.PI) * g.arc;
        }
      }
      draw();
      frame =
        time < FALL + STAGGER + RISE ? requestAnimationFrame(step) : 0;
    };

    const pour = (price: string, fresh = false) => {
      if (!width || !height) return;
      const gap = Math.max(2.6, width / 190);
      const points = spell(price, width, height, gap);
      const spare = Math.round(points.length * 0.45);
      const total = points.length + spare;
      const old = fresh ? [] : grains;
      grains = Array.from({ length: total }, (_, i) => {
        const [heapX, heapY] = heapSpot();
        const start = old.length ? old[i % old.length] : undefined;
        const [toX, toY] = points[i] ?? [heapX, heapY];
        return {
          x: start?.x ?? heapX,
          y: start?.y ?? heapY,
          fromX: start?.x ?? heapX,
          fromY: start?.y ?? heapY,
          heapX,
          heapY,
          toX: toX + (points[i] ? (Math.random() - 0.5) * gap * 0.5 : 0),
          toY: toY + (points[i] ? (Math.random() - 0.5) * gap * 0.5 : 0),
          wait: points[i] ? (toX / width) * STAGGER * 0.8 + Math.random() * STAGGER * 0.2 : 0,
          arc: points[i] ? height * (0.04 + Math.random() * 0.12) : 0,
          size: gap * (0.62 + Math.random() * 0.3),
          shade: Math.floor(Math.random() * SHADES.length),
        };
      });
      cancelAnimationFrame(frame);
      frame = 0;
      if (still.matches) {
        for (const g of grains) [g.x, g.y] = [g.toX, g.toY];
        draw();
      } else if (seen) {
        began = performance.now() - (old.length ? 0 : FALL);
        frame = requestAnimationFrame(step);
      } else draw();
    };

    const resize = new ResizeObserver(() => {
      const w = Math.round(element.clientWidth);
      const h = Math.round(element.clientHeight);
      if (w === width && h === height) return;
      width = w;
      height = h;
      const ratio = Math.min(2, devicePixelRatio || 1);
      element.width = w * ratio;
      element.height = h * ratio;
      pen.setTransform(ratio, 0, 0, ratio, 0, 0);
      pour(latest.current, true);
    });
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || seen) return;
        seen = true;
        pour(latest.current, true);
      },
      { threshold: 0.4 },
    );
    // Measuring before the typeface arrives would spell it in the wrong one.
    document.fonts.load('700 100px "Libre Franklin"').finally(() => {
      if (!live) return;
      resize.observe(element);
      watch.observe(element);
      change.current = pour;
    });

    return () => {
      live = false;
      change.current = undefined;
      cancelAnimationFrame(frame);
      resize.disconnect();
      watch.disconnect();
    };
  }, []);

  return <canvas ref={canvas} className="sand" aria-hidden="true" />;
}
