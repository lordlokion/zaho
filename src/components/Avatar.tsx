import { useId } from "react";

/**
 * Original illustrated character portraits, drawn as inline SVG.
 * No external images, no copyrighted characters, no network requests.
 * Each variant gets its own silhouette, outfit, hair and props so the cast
 * reads as eight different people instead of one face in eight colours.
 */
export function Avatar({
  palette,
  variant = 0,
  size = 160,
  className,
}: {
  palette: [string, string];
  variant?: number;
  size?: number;
  className?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [c1, c2] = palette;
  const v = ((variant % 8) + 8) % 8;

  const skin = ["#e9b990", "#c98a63", "#b97850", "#8d5a3b", "#f2d0b4", "#d99a6c", "#a96e4c", "#b9cf8f"][v];
  const hair = ["#efe6ff", "#171321", "#5b2a1f", "#1b1420", "#f6d6e8", "#2b1a2e", "#17111f", "#4d7c0f"][v];
  const brow = ["#7b6b8f", "#171321", "#3b1c14", "#1b1420", "#c98aa8", "#2b1a2e", "#17111f", "#3f6212"][v];
  const eye = ["#4c1d95", "#a78bfa", "#7c2d12", "#0ea5e9", "#db2777", "#7c2d12", "#7f1d1d", "#15803d"][v];

  const body = (() => {
    switch (v) {
      case 0: // Nova — cosmic wanderer
        return (
          <>
            <path d="M28 200c6-38 30-55 72-55s66 17 72 55z" fill="#171527" />
            <path d="M62 158c-5 14-8 28-8 42h92c0-14-3-28-8-42-12 11-26 16-38 16s-26-5-38-16z" fill="#252044" />
            <path d="M100 168v32" stroke={c2} strokeWidth="3" opacity="0.8" />
            <path d="M70 154l30 24 30-24" stroke={c2} strokeWidth="2" fill="none" opacity="0.65" />
            <circle cx="100" cy="190" r="5" fill={c2} />
          </>
        );
      case 1: // Kaito — quiet storm
        return (
          <>
            <path d="M20 200c8-40 34-57 80-57s72 17 80 57z" fill="#0d0b16" />
            <path d="M46 156c10-12 24-19 42-22l12 30 12-30c18 3 32 10 42 22l10 44H36z" fill="#1f1633" />
            <path d="M72 140l28 34 28-34" stroke={c2} strokeWidth="3" fill="none" opacity="0.75" />
            <path d="M92 174h16v26H92z" fill={c2} opacity="0.22" />
          </>
        );
      case 2: // Mira — sunlit trickster
        return (
          <>
            <path d="M24 200c6-36 32-54 76-54s70 18 76 54z" fill="#7c1d2c" />
            <path d="M42 154c14-14 32-21 58-21s44 7 58 21l6 46H36z" fill={c1} />
            <path d="M100 136v64" stroke="#ffedd5" strokeWidth="3" opacity="0.5" />
            <circle cx="100" cy="156" r="4" fill="#ffedd5" />
            <circle cx="100" cy="174" r="4" fill="#ffedd5" />
            <circle cx="100" cy="192" r="4" fill="#ffedd5" />
          </>
        );
      case 3: // Onyx — night owl detective
        return (
          <>
            <path d="M18 200c8-42 36-58 82-58s74 16 82 58z" fill="#10152b" />
            <path d="M40 154c12-12 30-19 60-19s48 7 60 19l8 46H32z" fill="#26324f" />
            <path d="M66 138l34 36 34-36" stroke="#93c5fd" strokeWidth="2" fill="none" opacity="0.7" />
            <path d="M100 154v46" stroke="#93c5fd" strokeWidth="2" opacity="0.45" />
            <circle cx="86" cy="172" r="3" fill="#93c5fd" opacity="0.8" />
            <circle cx="114" cy="184" r="3" fill="#93c5fd" opacity="0.8" />
          </>
        );
      case 4: // Luma — glitch angel
        return (
          <>
            <path d="M24 200c6-38 32-55 76-55s70 17 76 55z" fill="#2a1140" />
            <path d="M50 154c14-12 32-18 50-18s36 6 50 18l8 46H42z" fill="#7e22ce" opacity="0.72" />
            <g opacity="0.9">
              <path d="M34 120l-18-16 12-4-10-18 24 8 6-16 10 24z" fill={c2} opacity="0.8" />
              <path d="M166 120l18-16-12-4 10-18-24 8-6-16-10 24z" fill={c2} opacity="0.8" />
            </g>
            <path d="M86 154h28v46H86z" fill="#fdf4ff" opacity="0.15" />
            <path d="M90 160h8v8h-8zm16 16h8v8h-8zm-20 16h8v8h-8z" fill={c2} opacity="0.9" />
          </>
        );
      case 5: // Tofu — lovable tank
        return (
          <>
            <path d="M8 200c10-44 40-60 92-60s82 16 92 60z" fill="#7c2d12" />
            <path d="M26 156c18-15 40-22 74-22s56 7 74 22l8 44H18z" fill={c1} />
            <path d="M56 146c10 18 26 28 44 28s34-10 44-28" stroke="#fef3c7" strokeWidth="4" fill="none" opacity="0.55" />
            <circle cx="70" cy="182" r="4" fill="#fef3c7" opacity="0.5" />
            <circle cx="130" cy="182" r="4" fill="#fef3c7" opacity="0.5" />
          </>
        );
      case 6: // Sable — velvet villain
        return (
          <>
            <path d="M16 200c8-42 36-58 84-58s76 16 84 58z" fill="#120b10" />
            <path d="M34 152c14-16 36-24 66-24s52 8 66 24l8 48H26z" fill="#5f1220" />
            <path d="M100 132l-24 68h48z" fill="#2a0c14" />
            <path d="M68 148l32 22 32-22" stroke="#fca5a5" strokeWidth="2" fill="none" opacity="0.55" />
            <circle cx="100" cy="184" r="5" fill="#fca5a5" opacity="0.7" />
          </>
        );
      default: // Pip — chaos sprite
        return (
          <>
            <path d="M22 200c8-38 34-54 78-54s70 16 78 54z" fill="#14532d" />
            <path d="M46 154c14-13 32-19 54-19s40 6 54 19l8 46H38z" fill={c1} />
            <path d="M100 136v64" stroke="#ecfccb" strokeWidth="3" opacity="0.35" />
            <circle cx="78" cy="170" r="5" fill="#ecfccb" opacity="0.55" />
            <circle cx="122" cy="184" r="5" fill="#ecfccb" opacity="0.55" />
            <path d="M66 196c10-8 22-12 34-12s24 4 34 12" stroke="#ecfccb" strokeWidth="3" fill="none" opacity="0.4" />
          </>
        );
    }
  })();

  const hairBack = (() => {
    if (v === 0)
      return <path d="M46 92c0-42 24-58 54-58s54 16 54 58c0 26-4 48-12 68-16-12-26-22-42-22s-26 10-42 22c-8-20-12-42-12-68z" fill={hair} />;
    if (v === 1)
      return <path d="M50 96c-2-40 22-58 50-58s52 18 50 58c-2 26-6 40-12 54-10-18-18-30-38-30s-28 12-38 30c-6-14-10-28-12-54z" fill={hair} />;
    if (v === 2)
      return (
        <g fill={hair}>
          <circle cx="58" cy="72" r="18" />
          <circle cx="76" cy="52" r="20" />
          <circle cx="100" cy="44" r="22" />
          <circle cx="124" cy="52" r="20" />
          <circle cx="142" cy="72" r="18" />
          <circle cx="150" cy="96" r="16" />
          <circle cx="50" cy="96" r="16" />
          <path d="M52 96c0-30 20-48 48-48s48 18 48 48v30c-14-10-28-16-48-16s-34 6-48 16z" />
        </g>
      );
    if (v === 3)
      return (
        <g fill={hair}>
          <path d="M52 90c0-36 20-54 48-54s48 18 48 54v20H52z" />
          <circle cx="58" cy="66" r="15" />
          <circle cx="78" cy="50" r="17" />
          <circle cx="102" cy="46" r="18" />
          <circle cx="126" cy="54" r="16" />
          <circle cx="144" cy="74" r="14" />
        </g>
      );
    if (v === 4)
      return <path d="M48 94c0-40 22-58 52-58s52 18 52 58c0 24-4 40-10 52-12-10-24-16-42-16s-30 6-42 16c-6-12-10-28-10-52z" fill={hair} />;
    if (v === 5)
      return <path d="M48 96c-2-38 22-56 52-56s54 18 52 56c-2 20-6 32-10 42-12-12-24-18-42-18s-30 6-42 18c-4-10-8-22-10-42z" fill={hair} />;
    if (v === 6)
      return <path d="M50 92c0-38 22-56 50-56s50 18 50 56c0 18-4 30-8 40-14-10-26-16-42-16s-28 6-42 16c-4-10-8-22-8-40z" fill={hair} />;
    return (
      <g fill={hair}>
        <path d="M50 94c0-38 22-56 50-56s50 18 50 56c0 20-4 34-10 46-12-10-26-16-40-16s-28 6-40 16c-6-12-10-26-10-46z" />
        <path d="M60 46l-14-24 24 10z" />
        <path d="M140 46l14-24-24 10z" />
      </g>
    );
  })();

  const hairFront = (() => {
    if (v === 0)
      return (
        <g>
          <path d="M58 88c4-28 20-42 42-42 24 0 38 14 42 38-14-8-24-12-38-10-16 2-30 8-46 14z" fill={hair} />
          <path d="M66 66l-10-24 20 14z" fill={hair} />
          <path d="M134 66l10-24-20 14z" fill={hair} />
        </g>
      );
    if (v === 1)
      return (
        <g>
          <path d="M54 92c0-30 18-48 46-48 26 0 42 16 46 42-16-6-28-16-48-14-16 2-28 10-44 20z" fill={hair} />
          <path d="M58 94c8-18 22-28 40-30-8 12-14 26-14 40z" fill={hair} />
        </g>
      );
    if (v === 2)
      return <path d="M56 88c4-26 20-40 44-40 26 0 42 14 44 38-16-4-26-10-44-10-16 0-28 6-44 12z" fill={hair} />;
    if (v === 3)
      return <path d="M56 88c2-26 18-40 44-40s42 14 44 40c-12-6-24-12-44-12s-32 6-44 12z" fill={hair} />;
    if (v === 4)
      return (
        <g>
          <path d="M56 90c4-30 20-44 44-44s40 14 44 44c-12-8-26-12-44-12s-32 4-44 12z" fill={hair} />
          <path d="M62 58l14-24 6 26z" fill={hair} />
          <path d="M138 58l-14-24-6 26z" fill={hair} />
        </g>
      );
    if (v === 5)
      return <path d="M56 86c4-24 20-36 44-36s40 12 44 36c-14-4-26-8-44-8s-30 4-44 8z" fill={hair} />;
    if (v === 6)
      return <path d="M56 88c2-28 18-42 44-42s42 14 44 42c-14-8-26-12-44-12s-30 4-44 12z" fill={hair} />;
    return <path d="M56 88c4-28 20-42 44-42s40 14 44 42c-14-6-26-10-44-10s-30 4-44 10z" fill={hair} />;
  })();

  const accessory = (() => {
    if (v === 0)
      return (
        <g>
          <path d="M84 48l6-18 8 14 8-18 8 18 8-14 6 18" stroke="#fde68a" strokeWidth="3" fill="none" strokeLinejoin="round" />
          <circle cx="100" cy="30" r="3" fill="#fde68a" />
          <path d="M146 104c10 2 12 12 2 18" stroke="#fde68a" strokeWidth="3" fill="none" />
        </g>
      );
    if (v === 1)
      return (
        <g>
          <path d="M140 116l8 16-10 4-4-14z" fill={c2} />
          <path d="M60 116l-8 16 10 4 4-14z" fill={c2} />
          <path d="M78 74l44 0" stroke={c2} strokeWidth="2" opacity="0.5" />
        </g>
      );
    if (v === 2)
      return (
        <g>
          <circle cx="48" cy="112" r="10" fill="none" stroke="#fde68a" strokeWidth="4" />
          <circle cx="152" cy="112" r="10" fill="none" stroke="#fde68a" strokeWidth="4" />
          <path d="M60 58c10-12 22-18 40-18s30 6 40 18" stroke="#fde68a" strokeWidth="3" fill="none" opacity="0.7" />
        </g>
      );
    if (v === 3)
      return (
        <g>
          <path d="M46 76h108" stroke="#0f172a" strokeWidth="8" strokeLinecap="round" />
          <path d="M62 76c0-18 14-30 38-30s38 12 38 30z" fill="#0f172a" />
          <circle cx="116" cy="104" r="12" fill="none" stroke="#7dd3fc" strokeWidth="3" opacity="0.9" />
          <path d="M128 108l14 8" stroke="#7dd3fc" strokeWidth="3" />
        </g>
      );
    if (v === 4)
      return (
        <g>
          <ellipse cx="100" cy="34" rx="34" ry="9" fill="none" stroke="#fef08a" strokeWidth="4" />
          <ellipse cx="100" cy="34" rx="34" ry="9" fill="none" stroke="#fef08a" strokeWidth="2" opacity="0.5" transform="rotate(-8 100 34)" />
        </g>
      );
    if (v === 5)
      return (
        <g>
          <path d="M54 64c0-22 20-36 46-36s46 14 46 36z" fill={c1} />
          <path d="M54 62h92" stroke="#fef3c7" strokeWidth="5" opacity="0.65" />
          <path d="M52 150c8 8 22 12 48 12s40-4 48-12" stroke="#fef3c7" strokeWidth="5" fill="none" opacity="0.65" />
        </g>
      );
    if (v === 6)
      return (
        <g>
          <path d="M140 72l18-10-6 20z" fill="#fca5a5" opacity="0.75" />
          <path d="M60 72l-18-10 6 20z" fill="#fca5a5" opacity="0.75" />
          <circle cx="144" cy="106" r="4" fill="#fca5a5" />
        </g>
      );
    return (
      <g>
        <path d="M62 52l-16-18 26 6z" fill="#ecfccb" />
        <path d="M138 52l16-18-26 6z" fill="#ecfccb" />
        <path d="M84 58l6-14 8 10 8-14 6 18" stroke="#ecfccb" strokeWidth="2.5" fill="none" opacity="0.8" />
      </g>
    );
  })();

  return (
    <div
      className={className}
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        overflow: "hidden",
        position: "relative",
        background: `linear-gradient(150deg, ${c1}, ${c2})`,
        boxShadow: `0 22px 60px -22px ${c1}, inset 0 0 0 3px #fffaf0cc`,
      }}
    >
      <svg viewBox="0 0 200 200" width="100%" height="100%" role="img" aria-label="Original illustrated character portrait">
        <defs>
          <clipPath id={`clip-${uid}`}>
            <circle cx="100" cy="100" r="100" />
          </clipPath>
          <radialGradient id={`halo-${uid}`} cx="50%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`shirt-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={c1} />
            <stop offset="100%" stopColor={c2} />
          </linearGradient>
        </defs>

        <g clipPath={`url(#clip-${uid})`}>
          <rect width="200" height="200" fill={`url(#shirt-${uid})`} />
          <rect width="200" height="200" fill={`url(#halo-${uid})`} />

          {/* backdrop details */}
          <circle cx="30" cy="42" r="2.4" fill="#fffaf0" opacity="0.8" />
          <circle cx="170" cy="54" r="1.8" fill="#fffaf0" opacity="0.65" />
          <circle cx="154" cy="28" r="1.2" fill="#fffaf0" opacity="0.7" />
          <circle cx="22" cy="118" r="1.4" fill="#fffaf0" opacity="0.5" />
          {v === 3 && <circle cx="164" cy="150" r="22" fill="none" stroke="#7dd3fc" strokeWidth="1" opacity="0.25" />}
          {v === 4 && (
            <g fill="#fdf4ff" opacity="0.35">
              <rect x="18" y="20" width="8" height="8" />
              <rect x="178" y="88" width="6" height="6" />
              <rect x="26" y="168" width="6" height="6" />
            </g>
          )}

          {body}
          <path d="M84 150h32v20c0 9-32 9-32 0z" fill={skin} />
          <ellipse cx="100" cy="100" rx="42" ry="46" fill={skin} />
          <ellipse cx="58" cy="106" rx="8" ry="12" fill={skin} />
          <ellipse cx="142" cy="106" rx="8" ry="12" fill={skin} />
          {hairBack}
          <ellipse cx="100" cy="102" rx="42" ry="45" fill={skin} />
          {hairFront}

          {/* brows */}
          <path d="M78 94c4-3 10-3 14 0" stroke={brow} strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M108 94c4-3 10-3 14 0" stroke={brow} strokeWidth="3" strokeLinecap="round" fill="none" />

          {/* eyes */}
          {v === 1 ? (
            <>
              <path d="M78 106c4-4 10-4 14 0" stroke={eye} strokeWidth="3" fill="none" strokeLinecap="round" />
              <ellipse cx="115" cy="105" rx="5" ry="6" fill={eye} />
              <circle cx="116.6" cy="103" r="1.7" fill="#ffffff" />
            </>
          ) : v === 2 ? (
            <>
              <ellipse cx="85" cy="105" rx="5" ry="6" fill={eye} />
              <ellipse cx="115" cy="105" rx="5" ry="6" fill={eye} />
              <circle cx="86.6" cy="103" r="1.8" fill="#ffffff" />
              <circle cx="116.6" cy="103" r="1.8" fill="#ffffff" />
              <path d="M79 98l12 2M109 100l12-2" stroke={brow} strokeWidth="2" opacity="0.55" />
            </>
          ) : (
            <>
              <ellipse cx="85" cy="105" rx="5" ry="6" fill={eye} />
              <ellipse cx="115" cy="105" rx="5" ry="6" fill={eye} />
              <circle cx="86.6" cy="103" r="1.7" fill="#ffffff" />
              <circle cx="116.6" cy="103" r="1.7" fill="#ffffff" />
            </>
          )}

          {/* blush + freckles */}
          <ellipse cx="72" cy="119" rx="8" ry="4.2" fill="#e07a8a" opacity="0.4" />
          <ellipse cx="128" cy="119" rx="8" ry="4.2" fill="#e07a8a" opacity="0.4" />
          {(v === 2 || v === 7) && (
            <g fill={brow} opacity="0.55">
              <circle cx="76" cy="114" r="1.1" />
              <circle cx="82" cy="112" r="1" />
              <circle cx="118" cy="112" r="1" />
              <circle cx="124" cy="114" r="1.1" />
            </g>
          )}

          {/* mouth */}
          {v === 1 || v === 6 ? (
            <path d="M92 124c4 4 12 4 16 0" stroke="#8d4250" strokeWidth="3.4" strokeLinecap="round" fill="none" />
          ) : v === 2 || v === 5 || v === 7 ? (
            <path d="M88 121c6 9 18 9 24 0" stroke="#8d4250" strokeWidth="3.6" strokeLinecap="round" fill="none" />
          ) : (
            <path d="M92 124c4 5 12 5 16 0" stroke="#8d4250" strokeWidth="3.4" strokeLinecap="round" fill="none" />
          )}

          {accessory}

          {/* variant-specific face details */}
          {v === 3 && <path d="M72 88c8-4 16-4 24 0" stroke={brow} strokeWidth="4" strokeLinecap="round" opacity="0.45" />}
          {v === 6 && (
            <>
              <path d="M78 96l14 2" stroke="#17111f" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M108 98l14-2" stroke="#17111f" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M97 128l6 0" stroke="#7f1d1d" strokeWidth="3" strokeLinecap="round" />
            </>
          )}
          {v === 7 && (
            <>
              <ellipse cx="72" cy="119" rx="7" ry="4" fill="#4d7c0f" opacity="0.25" />
              <ellipse cx="128" cy="119" rx="7" ry="4" fill="#4d7c0f" opacity="0.25" />
            </>
          )}
          {v === 4 && (
            <g fill="#fdf4ff" opacity="0.9">
              <rect x="76" y="140" width="6" height="6" />
              <rect x="88" y="146" width="4" height="4" />
              <rect x="118" y="140" width="6" height="6" />
            </g>
          )}
          {v === 5 && (
            <g stroke="#7c2d12" strokeWidth="1.4" opacity="0.45">
              <path d="M80 108l4 2M116 110l4-2" />
            </g>
          )}
        </g>
      </svg>
    </div>
  );
}
