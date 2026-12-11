import { motion } from "motion/react";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkle } from "@/components/icons";

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

/* ------------------------------ buttons ------------------------------ */

type Variant = "primary" | "accent" | "soft" | "ghost";
type Size = "sm" | "md" | "lg";

const variantClass: Record<Variant, string> = {
  primary: "bg-brand-3 text-ink hover:brightness-95",
  accent: "text-paper",
  soft: "bg-card/70 text-ink hover:bg-ink/[0.08] hairline",
  ghost: "text-ink/70 hover:text-ink hover:bg-ink/[0.06]",
};

const sizeClass: Record<Size, string> = {
  sm: "h-10 px-4 text-[13px] rounded-full gap-1.5",
  md: "h-12 px-6 text-sm rounded-2xl gap-2",
  lg: "h-14 px-8 text-[15px] rounded-2xl gap-2",
};

export function Btn({
  variant = "primary",
  size = "md",
  className,
  children,
  accent,
  arrow,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  accent?: string;
  arrow?: boolean;
}) {
  return (
    <motion.button
      whileHover={rest.disabled ? undefined : { y: -1.5 }}
      whileTap={rest.disabled ? undefined : { scale: 0.97 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className={cx(
        "btn-sheen inline-flex select-none items-center justify-center font-semibold tracking-tight transition-colors disabled:cursor-not-allowed disabled:bg-ink/10 disabled:text-ink/60 disabled:opacity-100 disabled:shadow-none",
        variantClass[variant],
        sizeClass[size],
        className,
      )}
      style={variant === "accent" && !rest.disabled ? { backgroundColor: accent ?? "var(--color-brand-2)" } : undefined}
      {...(rest as object)}
    >
      <span className="relative z-[2] inline-flex items-center gap-2">
        {children}
        {arrow && <ArrowRight className="size-4" />}
      </span>
    </motion.button>
  );
}

export function LinkBtn({
  to,
  variant = "primary",
  size = "md",
  className,
  children,
  arrow,
  accent,
}: {
  to: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
  arrow?: boolean;
  accent?: string;
}) {
  return (
    <Link
      to={to}
      className={cx(
        "btn-sheen inline-flex select-none items-center justify-center font-semibold tracking-tight transition-colors",
        variantClass[variant],
        sizeClass[size],
        className,
      )}
      style={variant === "accent" ? { backgroundColor: accent ?? "var(--color-brand-2)" } : undefined}
    >
      <span className="relative z-[2] inline-flex items-center gap-2">
        {children}
        {arrow && <ArrowRight className="size-4" />}
      </span>
    </Link>
  );
}

/* ------------------------------ inputs ------------------------------ */

export function Field({
  label,
  hint,
  className,
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  return (
    <label className={cx("block", className)}>
      <span className="mb-2 flex items-baseline justify-between text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/65">
        {label}
        {hint && <span className="normal-case tracking-normal text-ink/65">{hint}</span>}
      </span>
      <input
        className="h-14 w-full rounded-2xl border border-ink/25 bg-card px-4 text-[16px] text-ink shadow-[inset_0_1px_0_#ffffff] outline-none transition focus:border-brand-2 focus:ring-4 focus:ring-brand-2/15 placeholder:text-ink/60"
        autoComplete="off"
        {...rest}
      />
    </label>
  );
}

export function ChoiceField({
  label,
  value,
  onChange,
  options,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
  className?: string;
}) {
  return (
    <fieldset className={cx("block", className)}>
      <legend className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/65">{label}</legend>
      <div className="grid grid-cols-2 gap-2">
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.value)}
              className={cx(
                "min-h-11 rounded-xl border px-3 py-2.5 text-[12px] font-medium leading-snug transition",
                active
                  ? "border-ink bg-ink text-paper shadow-[3px_3px_0_#17111f26]"
                  : "border-ink/15 bg-card text-ink/65 hover:border-ink/35 hover:text-ink",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/* ------------------------------ bits ------------------------------ */

export function Chip({
  children,
  className,
  dot,
}: {
  children: ReactNode;
  className?: string;
  dot?: string;
}) {
  return (
    <span
      className={cx(
        "inline-flex h-8 items-center gap-1.5 rounded-full border border-ink/12 bg-card/70 px-3 text-[11px] font-medium uppercase tracking-[0.14em] text-ink/70",
        className,
      )}
    >
      {dot && <span className="size-1.5 rounded-full" style={{ backgroundColor: dot }} />}
      {children}
    </span>
  );
}

export function EmojiTile({ emoji, accent, size = "md" }: { emoji: string; accent: string; size?: "sm" | "md" | "lg" }) {
  const dims = size === "lg" ? "size-16 text-3xl rounded-[22px]" : size === "sm" ? "size-10 text-lg rounded-xl" : "size-12 text-2xl rounded-2xl";
  return (
    <span
      className={cx("inline-grid shrink-0 place-items-center border border-ink/12 bg-card", dims)}
      style={{
        background: `radial-gradient(120% 120% at 20% 0%, ${accent}26, #ffffff 72%)`,
        boxShadow: `inset 0 1px 0 #ffffff, 4px 4px 0 ${accent}22`,
      }}
    >
      {emoji}
    </span>
  );
}

export function SectionLabel({ children, accent = "var(--color-brand-2)" }: { children: ReactNode; accent?: string }) {
  return (
    <div className="mb-6 flex items-center gap-3">
      <span className="size-1.5 rounded-full" style={{ backgroundColor: accent }} />
      <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-ink/70">{children}</span>
      <span className="h-px flex-1 bg-gradient-to-r from-ink/12 to-transparent" />
    </div>
  );
}

export function StatBar({ label, value, accent }: { label: string; value: number; accent: string }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-ink/65">
        <span>{label}</span>
        <span className="tabular-nums text-ink/85">{value}%</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-ink/10">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ type: "spring", stiffness: 60, damping: 18, delay: 0.15 }}
          className="h-full rounded-full"
          style={{ background: `linear-gradient(90deg, ${accent}, ${accent}b3)` }}
        />
      </div>
    </div>
  );
}

export function Marquee({ items, accent }: { items: string[]; accent: string }) {
  const row = [...items, ...items];
  return (
    <div className="ticker-mask relative overflow-hidden py-4">
      <div className="flex w-max animate-marquee items-center gap-8 whitespace-nowrap">
        {row.map((item, i) => (
          <span key={`${item}-${i}`} className="inline-flex items-center gap-8 text-[11px] font-medium uppercase tracking-[0.28em] text-ink/65">
            {item}
            <Sparkle className="size-3" style={{ color: i % 2 ? accent : "#17111f33" }} />
          </span>
        ))}
      </div>
    </div>
  );
}

export function Dots({ count, active, accent }: { count: number; active: number; accent: string }) {
  return (
    <div className="flex items-center gap-2">
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          className="h-1 rounded-full transition-all duration-300"
          style={{
            width: i === active ? 28 : 10,
            backgroundColor: i <= active ? accent : "#17111f22",
          }}
        />
      ))}
    </div>
  );
}

export function Spinner({ accent = "var(--color-brand-2)" }: { accent?: string }) {
  return (
    <span className="inline-flex items-center gap-1">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="size-1.5 rounded-full"
          style={{ backgroundColor: accent }}
          animate={{ y: [0, -5, 0], opacity: [0.35, 1, 0.35] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.13 }}
        />
      ))}
    </span>
  );
}

export function Notice({ tone = "neutral", children }: { tone?: "neutral" | "good"; children: ReactNode }) {
  return (
    <motion.p
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      className={cx(
        "text-center text-[12px] leading-relaxed",
        tone === "good" ? "text-success" : "text-ink/70",
      )}
    >
      {children}
    </motion.p>
  );
}
