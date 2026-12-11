import type { CSSProperties, ReactNode } from "react";

export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1350;

/**
 * The share card is a fixed 1080 × 1350 canvas (Instagram's 4:5 portrait).
 * It is rendered as DOM, previewed scaled down, and exported as a PNG.
 * Keep everything inside self-contained: no backdrop blur, no external images.
 */
export function ShareCard({
  accent,
  emoji,
  index,
  slug,
  children,
  background,
  tone = "paper",
}: {
  accent: string;
  emoji: string;
  index: number;
  slug: string;
  children: ReactNode;
  background?: string;
  tone?: "dark" | "paper";
}) {
  const ink = tone === "paper" ? "#17111f" : "#f7f2e9";
  const soft = tone === "paper" ? "#17111f99" : "#f7f2e966";
  return (
    <div
      className="relative overflow-hidden"
      style={{
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        backgroundColor: tone === "paper" ? "#fbf5e8" : "#0a0810",
        backgroundImage:
          background ??
          `radial-gradient(90% 62% at 12% -4%, ${accent}2e 0%, transparent 58%),
           radial-gradient(70% 50% at 100% 8%, ${accent}1f 0%, transparent 60%),
           radial-gradient(90% 70% at 50% 120%, ${accent}22 0%, transparent 62%),
           linear-gradient(158deg, #fffaf1 0%, #fbf5e8 52%, #f4ecdc 100%)`,
        fontFamily: "var(--font-sans)",
        color: ink,
      }}
    >
      {/* fine grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.5,
          backgroundImage:
            "linear-gradient(to right, #17111f0a 1px, transparent 1px), linear-gradient(to bottom, #17111f0a 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage: "radial-gradient(120% 90% at 50% 0%, black 20%, transparent 78%)",
          WebkitMaskImage: "radial-gradient(120% 90% at 50% 0%, black 20%, transparent 78%)",
        }}
      />

      {/* halo rings */}
      <div
        style={{
          position: "absolute",
          right: -190,
          top: -230,
          width: 620,
          height: 620,
          borderRadius: "50%",
          border: `2px solid ${accent}33`,
          boxShadow: `0 0 120px -20px ${accent}44 inset`,
        }}
      />
      <div
        style={{
          position: "absolute",
          right: -95,
          top: -140,
          width: 400,
          height: 400,
          borderRadius: "50%",
          border: `1.5px dashed ${accent}2e`,
        }}
      />

      {/* grain */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: tone === "paper" ? 0.28 : 0.5,
          mixBlendMode: tone === "paper" ? "multiply" : "overlay",
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.35'/%3E%3C/svg%3E\")",
        }}
      />

      {/* top row */}
      <div
        style={{
          position: "absolute",
          top: 62,
          left: 72,
          right: 72,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 13,
              display: "grid",
              placeItems: "center",
              background: `linear-gradient(140deg, ${accent}, #ffffff22)`,
              color: tone === "paper" ? "#fffaf0" : "#0a0810",
              fontWeight: 800,
              fontSize: 24,
              fontFamily: "var(--font-display)",
              letterSpacing: "-0.05em",
            }}
          >
            z
          </div>
          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: "0.22em",
              fontFamily: "var(--font-display)",
              color: tone === "paper" ? "#17111fcc" : "#f7f2e9dd",
            }}
          >
            ZAHO.APP
          </div>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "10px 18px",
            borderRadius: 999,
            border: tone === "paper" ? "1px solid #17111f26" : "1px solid #ffffff1f",
            background: tone === "paper" ? "#17111f0a" : "#ffffff0d",
            fontSize: 18,
            letterSpacing: "0.14em",
            color: tone === "paper" ? "#17111fb3" : "#f7f2e9b3",
          }}
        >
          <span style={{ fontSize: 22 }}>{emoji}</span>
          APP {String(index).padStart(2, "0")} / 20
        </div>
      </div>

      {/* body */}
      <div
        style={{
          position: "absolute",
          top: 168,
          left: 78,
          right: 78,
          bottom: 154,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 26,
        }}
      >
        {children}
      </div>

      {/* footer */}
      <div
        style={{
          position: "absolute",
          left: 78,
          right: 78,
          bottom: 54,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingTop: 26,
          borderTop: tone === "paper" ? "1px solid #17111f1f" : "1px solid #ffffff14",
          fontSize: 19,
          letterSpacing: "0.02em",
          color: soft,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "11px 22px",
              borderRadius: 999,
              background: tone === "paper" ? "#17111f" : accent,
              color: tone === "paper" ? "#fbf5e8" : "#0a0810",
              fontWeight: 800,
              fontSize: 22,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              lineHeight: 1,
            }}
          >
            Try yours <span style={{ fontSize: 22, lineHeight: 0.8 }}>→</span>
          </span>
          <span style={{ color: tone === "paper" ? "#17111f" : "#f7f2e9e6", fontWeight: 700, fontSize: 28 }}>
            zaho.app/g/{slug}
          </span>
        </div>
        <span style={{ fontSize: 17 }}>made for the group chat</span>
      </div>
    </div>
  );
}

/* ------------------------------ card building blocks ------------------------------ */

export function CardKicker({ children, accent }: { children: ReactNode; accent: string }) {
  return (
    <div
      style={{
        fontSize: 20,
        fontWeight: 600,
        letterSpacing: "0.3em",
        textTransform: "uppercase",
        color: accent,
      }}
    >
      {children}
    </div>
  );
}

export function CardStat({
  value,
  suffix,
  accent,
  caption,
}: {
  value: string | number;
  suffix?: string;
  accent: string;
  caption?: string;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", alignItems: "flex-start", lineHeight: 0.8 }}>
        <span
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 800,
            fontSize: 290,
            letterSpacing: "-0.075em",
            color: "#17111f",
            textShadow: `0 24px 70px ${accent}33`,
          }}
        >
          {value}
        </span>
        {suffix && (
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: 110,
              marginTop: 34,
              marginLeft: 6,
              color: accent,
            }}
          >
            {suffix}
          </span>
        )}
      </div>
      {caption && <div style={{ fontSize: 30, color: "#17111f99", letterSpacing: "-0.01em" }}>{caption}</div>}
    </div>
  );
}

export function CardTitle({ children, size = 72 }: { children: ReactNode; size?: number }) {
  return (
    <div
      style={{
        fontFamily: "var(--font-display)",
        fontWeight: 700,
        fontSize: size,
        lineHeight: 0.98,
        letterSpacing: "-0.035em",
        textWrap: "balance",
      }}
    >
      {children}
    </div>
  );
}

export function CardSub({ children }: { children: ReactNode }) {
  return <div style={{ fontSize: 30, lineHeight: 1.4, color: "#17111f99" }}>{children}</div>;
}

export function CardNames({ left, right, accent }: { left: string; right: string; accent: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 40, fontWeight: 600 }}>
      <span style={{ color: "#17111f" }}>{left}</span>
      <span style={{ color: accent, fontSize: 34 }}>+</span>
      <span style={{ color: "#17111f" }}>{right}</span>
    </div>
  );
}

export function CardSticker({
  children,
  accent,
  style,
}: {
  children: ReactNode;
  accent: string;
  style?: CSSProperties;
}) {
  return (
    <div
      style={{
        display: "inline-flex",
        alignSelf: "flex-start",
        alignItems: "center",
        gap: 10,
        padding: "14px 24px",
        borderRadius: 999,
        background: accent,
        color: "#fffaf0",
        fontWeight: 700,
        fontSize: 22,
        letterSpacing: "0.02em",
        transform: "rotate(-4deg)",
        boxShadow: `0 20px 50px -18px ${accent}aa`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function CardRows({
  rows,
  accent,
  numbered = false,
}: {
  rows: Array<{ label: string; value: string }>;
  accent: string;
  numbered?: boolean;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 0, width: "100%" }}>
      {rows.map((row, i) => (
        <div
          key={`${row.label}-${i}`}
          style={{
            display: "flex",
            alignItems: "baseline",
            gap: 18,
            padding: "18px 0",
            borderBottom: i === rows.length - 1 ? "none" : "1px solid #17111f14",
          }}
        >
          {numbered && (
            <span style={{ fontSize: 20, color: `${accent}cc`, fontFamily: "var(--font-display)", minWidth: 34 }}>
              {String(i + 1).padStart(2, "0")}
            </span>
          )}
          <span style={{ fontSize: 28, color: "#17111f77", minWidth: 132 }}>{row.label}</span>
          <span style={{ fontSize: 30, fontWeight: 600, flex: 1, textAlign: "right" }}>{row.value}</span>
        </div>
      ))}
    </div>
  );
}

export function CardFooterNote({ children, accent }: { children: ReactNode; accent: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 22, color: `${accent}cc` }}>
      {children}
    </div>
  );
}

/** Three tiny facts that make a share card feel like a full reading, not just a number. */
export function CardFacts({
  facts,
  accent,
}: {
  facts: Array<{ emoji: string; label: string; value: string }>;
  accent: string;
}) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${facts.length}, minmax(0, 1fr))`,
        gap: 12,
        width: "100%",
      }}
    >
      {facts.map((fact) => (
        <div
          key={fact.label}
          style={{
            minWidth: 0,
            padding: "15px 17px",
            borderRadius: 20,
            border: `1px solid ${accent}24`,
            background: `${accent}08`,
          }}
        >
          <div style={{ fontSize: 25, lineHeight: 1 }}>{fact.emoji}</div>
          <div
            style={{
              marginTop: 8,
              fontSize: 14,
              lineHeight: 1.2,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              color: "#17111f80",
            }}
          >
            {fact.label}
          </div>
          <div style={{ marginTop: 5, fontSize: 23, lineHeight: 1.05, fontWeight: 700 }}>{fact.value}</div>
        </div>
      ))}
    </div>
  );
}
