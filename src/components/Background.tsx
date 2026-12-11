export function Background() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-ink">
      {/* Two brand hues only. The old cyan third blob pushed the accent past 10%. */}
      <div
        className="absolute -left-[20%] -top-[26%] h-[58vw] w-[58vw] animate-drift rounded-full opacity-35 blur-[110px]"
        style={{
          background: "radial-gradient(circle at 35% 35%, oklch(0.44 0.17 300) 0%, oklch(0.28 0.12 300) 45%, transparent 72%)",
          animationDelay: "-4s",
        }}
      />
      <div
        className="absolute -right-[16%] top-[2%] h-[44vw] w-[44vw] animate-drift rounded-full opacity-30 blur-[120px]"
        style={{
          background: "radial-gradient(circle at 60% 40%, oklch(0.46 0.17 15) 0%, oklch(0.3 0.12 15) 48%, transparent 74%)",
          animationDelay: "-9s",
        }}
      />
      <div
        className="absolute bottom-[-24%] left-[28%] h-[40vw] w-[40vw] animate-drift rounded-full opacity-20 blur-[130px]"
        style={{
          background: "radial-gradient(circle at 50% 50%, oklch(0.5 0.13 80) 0%, oklch(0.3 0.08 80) 45%, transparent 74%)",
          animationDelay: "-14s",
        }}
      />

      {/* 72px grid = 8pt rhythm, barely there. */}
      <div
        className="absolute inset-0 opacity-[0.09]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #ffffff14 1px, transparent 1px), linear-gradient(to bottom, #ffffff14 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage: "radial-gradient(100% 65% at 50% 0%, black 0%, transparent 72%)",
          WebkitMaskImage: "radial-gradient(100% 65% at 50% 0%, black 0%, transparent 72%)",
        }}
      />

      {/* Strong vignette keeps ~60% of the canvas neutral. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 80% at 50% 8%, transparent 24%, oklch(0.145 0.012 300 / 0.82) 78%, oklch(0.145 0.012 300) 100%)",
        }}
      />
      <div className="grain absolute inset-0" />
    </div>
  );
}
