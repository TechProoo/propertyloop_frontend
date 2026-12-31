const COLOURS = ["#ffd98a", "#e0b45c", "#b98a3e", "#fff1cf", "#1f6f43"];

/**
 * Throws confetti in from both sides of the screen, for `ms`. The package is
 * fetched only when this runs. Nothing is thrown when motion is reduced.
 * Returns a function that stops it and clears the screen.
 */
export function throwConfetti(ms: number): () => void {
  let on = true;
  let timer = 0;
  let clear = () => {};
  import("canvas-confetti")
    .then(({ default: confetti }) => {
      if (!on) return;
      clear = () => confetti.reset();
      const end = Date.now() + ms;
      const wide = innerWidth >= 768;
      const shoot = () => {
        for (const side of [0, 1]) {
          void confetti({
            particleCount: wide ? 12 : 6,
            angle: side ? 120 : 60,
            spread: 58,
            startVelocity: wide ? 62 : 44,
            origin: { x: side, y: 0.62 },
            colors: COLOURS,
            scalar: 0.8,
            zIndex: 60,
            disableForReducedMotion: true,
          });
        }
        if (Date.now() < end) timer = window.setTimeout(shoot, 130);
      };
      shoot();
    })
    .catch(() => {
      /* The page works the same without it. */
    });
  return () => {
    on = false;
    clearTimeout(timer);
    clear();
  };
}
