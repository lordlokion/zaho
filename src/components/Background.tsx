export function Background() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-ink">
      <div
        className="absolute -left-[18%] -top-[22%] h-[62vw] w-[62vw] animate-drift rounded-full opacity-55 blur-[90px] sm:opacity-70"
        style={{
          background: "radial-gradient(circle at 30% 30%, #7c3aed 0%, #4c1d95 42%, transparent 70%)",
          animationDelay: "-4s",
        }}
      />
      <div
        className="absolute -right-[14%] top-[6%] h-[48vw] w-[48vw] animate-drift rounded-full opacity-40 blur-[100px]"
        style={{
          background: "radial-gradient(circle at 60% 40%, #f43f5e 0%, #9f1239 45%, transparent 72%)",
          animationDelay: "-9s",
        }}
      />
      <div
        className="absolute bottom-[-20%] left-[22%] h-[52vw] w-[52vw] animate-drift rounded-full opacity-35 blur-[110px]"
        style={{
          background: "radial-gradient(circle at 50% 50%, #22d3ee 0%, #0e7490 45%, transparent 72%)",
          animationDelay: "-14s",
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.16]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #ffffff1a 1px, transparent 1px), linear-gradient(to bottom, #ffffff1a 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage: "radial-gradient(100% 70% at 50% 0%, black 0%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(100% 70% at 50% 0%, black 0%, transparent 75%)",
        }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_10%,transparent_30%,#07060a_88%)]" />
    </div>
  );
}
