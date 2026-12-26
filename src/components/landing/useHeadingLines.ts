import { useLayoutEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

/** Raises each [data-lines] heading into place, line by line, as it appears. */
export function useHeadingLines(root: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return;

    // Sections grow as their listings arrive, which moves every trigger below.
    let timer: number | undefined;
    const watcher = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 150);
    });
    watcher.observe(element);

    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const splits = gsap.utils
        .toArray<HTMLElement>("[data-lines]", element)
        .map((heading) =>
          SplitText.create(heading, {
            type: "lines",
            mask: "lines",
            linesClass: "display-line",
            autoSplit: true,
            onSplit: (split) =>
              gsap.from(split.lines, {
                yPercent: 110,
                duration: 0.9,
                stagger: 0.09,
                ease: "power3.out",
                scrollTrigger: { trigger: heading, start: "top 90%", once: true },
              }),
          }),
        );
      return () => splits.forEach((split) => split.revert());
    });

    return () => {
      window.clearTimeout(timer);
      watcher.disconnect();
      media.revert();
    };
  }, [root]);
}
