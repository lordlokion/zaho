import confetti from "canvas-confetti";

export function celebrate(colors: string[]) {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const base = {
    colors,
    disableForReducedMotion: true,
    ticks: 160,
    scalar: 0.9,
    zIndex: 70,
  } as const;

  confetti({ ...base, particleCount: 34, spread: 62, angle: 62, origin: { x: 0.06, y: 0.78 } });
  confetti({ ...base, particleCount: 34, spread: 62, angle: 118, origin: { x: 0.94, y: 0.78 } });
  window.setTimeout(() => {
    confetti({ ...base, particleCount: 70, spread: 110, startVelocity: 26, origin: { y: 0.42 } });
  }, 170);
}

export function pop() {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  confetti({
    particleCount: 22,
    spread: 50,
    startVelocity: 22,
    scalar: 0.7,
    ticks: 80,
    disableForReducedMotion: true,
    zIndex: 70,
  });
}
