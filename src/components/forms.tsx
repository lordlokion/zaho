import { useEffect, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { Btn, Field, Spinner } from "@/components/ui";
import { Sparkle } from "@/components/icons";
import type { CSSProperties, FormEvent } from "react";

/** Shared card around every game form. */
export function FormPanel({
  children,
  accent,
  title,
  subtitle,
}: {
  children: ReactNode;
  accent: string;
  title?: string;
  subtitle?: string;
}) {
  return (
    <div
      className="relative overflow-hidden rounded-[32px] border border-white/12 bg-ink-card/70 p-6 backdrop-blur-xl sm:p-8"
      style={{ "--accent": accent } as CSSProperties}
    >
      <div
        className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full blur-3xl"
        style={{ backgroundColor: `${accent}18` }}
      />
      {(title || subtitle) && (
        <div className="relative mb-6">
          {title && <h2 className="display text-[22px]">{title}</h2>}
          {subtitle && <p className="mt-2 text-[13px] leading-[1.7] text-cream/65">{subtitle}</p>}
        </div>
      )}
      <div className="relative">{children}</div>
    </div>
  );
}

/** Fake scan interstitial. Sells the "calculation" without wasting real time. */
export function Scanning({ lines = [], accent }: { lines?: string[]; accent: string }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (lines.length === 0) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % lines.length), 420);
    return () => window.clearInterval(id);
  }, [lines.length]);

  const current = lines[index] ?? "Consulting the vibes…";

  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center rounded-[32px] border border-white/12 bg-white/[0.03] px-6 py-16 text-center">
      <div className="relative grid size-24 place-items-center">
        <span className="absolute inset-0 rounded-full border border-white/12" />
        <motion.span
          className="absolute inset-0 rounded-full border-2 border-transparent"
          style={{ borderTopColor: accent, borderRightColor: `${accent}55` }}
          animate={{ rotate: 360 }}
          transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
        />
        <motion.span
          className="absolute inset-3 rounded-full border border-transparent"
          style={{ borderBottomColor: `${accent}99` }}
          animate={{ rotate: -360 }}
          transition={{ duration: 1.7, repeat: Infinity, ease: "linear" }}
        />
        <Sparkle className="size-6" style={{ color: accent }} />
      </div>

      <motion.p
        key={current}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-8 max-w-xs text-[13px] font-medium text-cream/75"
      >
        {current}
      </motion.p>

      <div className="mt-3 flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-cream/70">
        <Spinner accent={accent} /> calculating
      </div>

      <div className="mt-6 h-1 w-44 overflow-hidden rounded-full bg-white/12">
        <motion.div
          className="h-full rounded-full"
          style={{ background: `linear-gradient(90deg, ${accent}, #ffffff88)` }}
          initial={{ width: "6%" }}
          animate={{ width: "94%" }}
          transition={{ duration: 1.25, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}

/** Two-name form used by the love / friendship / enemy / future apps. */
export function DuoForm({
  a,
  b,
  setA,
  setB,
  labelA = "Your name",
  labelB = "Their name",
  placeholderA = "e.g. Aditi",
  placeholderB = "e.g. Rahul",
  accent,
  cta,
  onSubmit,
  extra,
}: {
  a: string;
  b: string;
  setA: (v: string) => void;
  setB: (v: string) => void;
  labelA?: string;
  labelB?: string;
  placeholderA?: string;
  placeholderB?: string;
  accent: string;
  cta: string;
  onSubmit: () => void;
  extra?: ReactNode;
}) {
  const valid = a.trim().length > 0 && b.trim().length > 0;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (valid) onSubmit();
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={labelA} value={a} onChange={(e) => setA(e.target.value)} placeholder={placeholderA} maxLength={32} />
        <Field label={labelB} value={b} onChange={(e) => setB(e.target.value)} placeholder={placeholderB} maxLength={32} />
      </div>
      {extra}
      <Btn type="submit" variant="accent" accent={accent} size="lg" className="w-full" disabled={!valid} arrow>
        {cta}
      </Btn>
      <p className="text-center text-[11px] text-cream/70">Names are mixed locally. Nothing is saved or sent anywhere.</p>
    </form>
  );
}

/** Single-name (and optional birthday) form. */
export function SoloForm({
  children,
  accent,
  cta,
  onSubmit,
  disabled,
  note,
}: {
  children: ReactNode;
  accent: string;
  cta: string;
  onSubmit: () => void;
  disabled?: boolean;
  note?: string;
}) {
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!disabled) onSubmit();
  };
  return (
    <form onSubmit={submit} className="space-y-6">
      {children}
      <Btn type="submit" variant="accent" accent={accent} size="lg" className="w-full" disabled={disabled} arrow>
        {cta}
      </Btn>
      <p className="text-center text-[11px] text-cream/70">{note ?? "Runs on your device. Nothing is uploaded."}</p>
    </form>
  );
}
