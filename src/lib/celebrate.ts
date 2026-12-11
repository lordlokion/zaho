async function confetti() {
  const mod = await import("canvas-confetti");
  return mod.default;
}

export function celebrate(colors: string[]) {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  void confetti().then((fire) => {
    const base = {
      colors,
      disableForReducedMotion: true,
      ticks: 160,
      scalar: 0.9,
      zIndex: 70,
    } as const;

    fire({ ...base, particleCount: 34, spread: 62, angle: 62, origin: { x: 0.06, y: 0.78 } });
    fire({ ...base, particleCount: 34, spread: 62, angle: 118, origin: { x: 0.94, y: 0.78 } });
    window.setTimeout(() => {
      fire({ ...base, particleCount: 70, spread: 110, startVelocity: 26, origin: { y: 0.42 } });
    }, 170);
  });
}

export function pop() {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  void confetti().then((fire) => {
    fire({
      particleCount: 22,
      spread: 50,
      startVelocity: 22,
      scalar: 0.7,
      ticks: 80,
      disableForReducedMotion: true,
      zIndex: 70,
    });
  });
}
