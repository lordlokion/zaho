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
  const [c1, c2] = palette;
  const skin = ["#f5cba7", "#e8b48c", "#c98a63", "#f2d0b4", "#a96e4c"][variant % 5];
  const hair = ["#1b1424", "#2b1a2e", "#3b2233", "#141019", "#4a2b2b"][variant % 5];
  const accessory = variant % 4;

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
        boxShadow: `0 20px 60px -22px ${c1}, inset 0 0 0 1px #ffffff33`,
      }}
    >
      <svg viewBox="0 0 200 200" width="100%" height="100%" aria-hidden>
        <defs>
          <radialGradient id={`halo-${variant}`} cx="50%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`shirt-${variant}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0f0c17" />
            <stop offset="100%" stopColor="#2a2135" />
          </linearGradient>
        </defs>

        <rect width="200" height="200" fill={`url(#halo-${variant})`} />
        {/* stars */}
        <circle cx="36" cy="44" r="2.4" fill="#ffffff" opacity="0.8" />
        <circle cx="166" cy="58" r="1.8" fill="#ffffff" opacity="0.65" />
        <circle cx="150" cy="30" r="1.2" fill="#ffffff" opacity="0.7" />
        <circle cx="24" cy="120" r="1.4" fill="#ffffff" opacity="0.5" />

        {/* shoulders */}
        <path d="M42 200c4-34 28-48 58-48s54 14 58 48z" fill={`url(#shirt-${variant})`} />
        <path d="M84 156h32v18c0 8-32 8-32 0z" fill={skin} />

        {/* hair back */}
        <ellipse cx="100" cy="98" rx="57" ry="56" fill={hair} />
        {variant % 3 === 0 && <ellipse cx="100" cy="62" rx="44" ry="26" fill={hair} />}

        {/* head */}
        <ellipse cx="100" cy="102" rx="44" ry="47" fill={skin} />

        {/* bangs */}
        {variant % 3 === 0 ? (
          <path d="M58 92c2-28 20-42 46-42 26 0 40 16 40 40-12-10-22-14-34-12-16 3-30 10-52 14z" fill={hair} />
        ) : variant % 3 === 1 ? (
          <path d="M56 96c0-30 18-46 44-46s44 16 44 44c-14-8-24-22-42-20-14 2-24 14-46 22z" fill={hair} />
        ) : (
          <path d="M57 98c-4-32 16-50 43-50 30 0 47 20 43 52-8-16-20-24-36-26-16-2-36 8-50 24z" fill={hair} />
        )}

        {/* brows */}
        <path d="M78 94c4-3 10-3 14 0" stroke={hair} strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M108 94c4-3 10-3 14 0" stroke={hair} strokeWidth="3" strokeLinecap="round" fill="none" />

        {/* eyes */}
        <ellipse cx="85" cy="106" rx="5" ry="6" fill="#191320" />
        <ellipse cx="115" cy="106" rx="5" ry="6" fill="#191320" />
        <circle cx="86.6" cy="104" r="1.7" fill="#ffffff" />
        <circle cx="116.6" cy="104" r="1.7" fill="#ffffff" />

        {/* blush */}
        <ellipse cx="72" cy="120" rx="8" ry="4.4" fill="#e07a8a" opacity="0.42" />
        <ellipse cx="128" cy="120" rx="8" ry="4.4" fill="#e07a8a" opacity="0.42" />

        {/* mouth */}
        {variant % 2 === 0 ? (
          <path d="M92 124c4 5 12 5 16 0" stroke="#8d4250" strokeWidth="3.4" strokeLinecap="round" fill="none" />
        ) : (
          <ellipse cx="100" cy="126" rx="5" ry="6" fill="#8d4250" opacity="0.85" />
        )}

        {accessory === 1 && (
          <g stroke="#f8fafc" strokeWidth="3" fill="none" opacity="0.9">
            <circle cx="85" cy="106" r="12" />
            <circle cx="115" cy="106" r="12" />
            <path d="M97 106h6" />
          </g>
        )}
        {accessory === 2 && (
          <g fill="#fde68a">
            <path d="M140 74l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" />
            <circle cx="146" cy="132" r="3" />
          </g>
        )}
        {accessory === 3 && (
          <g>
            <path d="M56 100c0-32 20-50 44-50s44 18 44 50" stroke={hair} strokeWidth="9" fill="none" strokeLinecap="round" />
            <rect x="46" y="94" width="12" height="20" rx="6" fill={hair} />
            <rect x="142" y="94" width="12" height="20" rx="6" fill={hair} />
          </g>
        )}
      </svg>
    </div>
  );
}
