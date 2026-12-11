export function Background() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-paper">
      {/* Pastel acid wash: lilac, peach and lime on warm paper. */}
      <div
        className="absolute -left-[22%] -top-[28%] h-[62vw] w-[62vw] animate-drift rounded-full opacity-60 blur-[110px]"
        style={{
          background: "radial-gradient(circle at 38% 36%, oklch(0.82 0.12 300) 0%, oklch(0.9 0.06 300) 44%, transparent 72%)",
          animationDelay: "-4s",
        }}
      />
      <div
        className="absolute -right-[18%] top-[-2%] h-[52vw] w-[52vw] animate-drift rounded-full opacity-55 blur-[120px]"
        style={{
          background: "radial-gradient(circle at 60% 40%, oklch(0.86 0.12 25) 0%, oklch(0.94 0.05 25) 48%, transparent 74%)",
          animationDelay: "-9s",
        }}
      />
      <div
        className="absolute bottom-[-26%] left-[22%] h-[48vw] w-[48vw] animate-drift rounded-full opacity-50 blur-[130px]"
        style={{
          background: "radial-gradient(circle at 50% 50%, oklch(0.92 0.15 118) 0%, oklch(0.96 0.07 118) 42%, transparent 72%)",
          animationDelay: "-14s",
        }}
      />

      {/* Faint ink dot grid = scrapbook paper. */}
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage: "radial-gradient(circle, #17111f14 1px, transparent 1px)",
          backgroundSize: "24px 24px",
          maskImage: "radial-gradient(110% 75% at 50% 0%, black 12%, transparent 76%)",
          WebkitMaskImage: "radial-gradient(110% 75% at 50% 0%, black 12%, transparent 76%)",
        }}
      />

      {/* Warm paper haze instead of a dark vignette. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 80% at 50% 0%, transparent 30%, oklch(0.965 0.02 85 / 0.72) 74%, oklch(0.965 0.02 85) 100%)",
        }}
      />
      <div className="grain absolute inset-0" />
    </div>
  );
}
