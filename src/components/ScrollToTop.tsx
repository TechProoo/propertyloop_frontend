import { useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import gsap from "gsap";

export default function ScrollToTop() {
  const { pathname } = useLocation();
  const previous = useRef(pathname);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    if (previous.current === pathname) return;
    previous.current = pathname;

    const page =
      document.querySelector("main") ?? document.getElementById("root");
    if (!page) return;
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        page,
        { opacity: 0.55 },
        {
          opacity: 1,
          duration: 0.46,
          ease: "power2.out",
          clearProps: "opacity",
        },
      );
    });
    return () => motion.revert();
  }, [pathname]);

  return null;
}
