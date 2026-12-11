import type { ReactNode } from "react";
import { cx } from "@/components/ui";

/* ------------------------------ shared result sections ------------------------------ */

export function DetailSection({
  emoji,
  eyebrow,
  title,
  note,
  children,
}: {
  emoji?: string;
  eyebrow?: string;
  title: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <section className="mt-10">
      <div className="flex items-end justify-between gap-5 border-b border-ink/12 pb-4">
        <div className="min-w-0">
          {eyebrow && (
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-ink/65">
              {emoji && <span className="mr-2 text-[13px]">{emoji}</span>}
              {eyebrow}
            </p>
          )}
          <h2 className="display mt-2 text-2xl sm:text-[30px]">{title}</h2>
        </div>
        {note && <p className="hidden max-w-[34ch] text-right text-[11px] leading-relaxed text-ink/65 sm:block">{note}</p>}
      </div>
      {note && <p className="mt-3 text-[11px] leading-relaxed text-ink/65 sm:hidden">{note}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function DetailGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cx("grid gap-3 sm:grid-cols-2 lg:grid-cols-3", className)}>{children}</div>;
}

export function DetailCard({
  emoji,
  label,
  title,
  children,
  accent,
  className,
}: {
  emoji: string;
  label: string;
  title?: ReactNode;
  children?: ReactNode;
  accent: string;
  className?: string;
}) {
  return (
    <article
      className={cx("relative overflow-hidden rounded-3xl border border-ink/12 bg-card/70 p-5", className)}
      style={{ boxShadow: `4px 4px 0 ${accent}12` }}
    >
      <span
        className="absolute inset-x-0 top-0 h-[3px]"
        style={{ background: `linear-gradient(90deg, ${accent}, ${accent}00)` }}
      />
      <div className="flex items-start justify-between gap-3">
        <p className="text-[10px] font-semibold uppercase leading-[1.45] tracking-[0.2em] text-ink/65">{label}</p>
        <span className="text-[24px] leading-none" aria-hidden>
          {emoji}
        </span>
      </div>
      {title && <h3 className="display mt-2.5 text-[22px] leading-[1.06]">{title}</h3>}
      {children && <div className="mt-2 text-[12.5px] leading-[1.65] text-ink/70">{children}</div>}
    </article>
  );
}

export function DetailMeter({ label, value, accent }: { label: string; value: number; accent: string }) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3 text-[10px] uppercase tracking-[0.16em] text-ink/65">
        <span>{label}</span>
        <span className="tabular-nums text-[11px] text-ink/80">{value}%</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-ink/10">
        <div
          className="h-full rounded-full transition-[width] duration-700"
          style={{ width: `${value}%`, background: `linear-gradient(90deg, ${accent}, ${accent}b3)` }}
        />
      </div>
    </div>
  );
}

export function DetailTimeline({
  items,
  accent,
}: {
  items: Array<{ emoji: string; label: string; line: string }>;
  accent: string;
}) {
  return (
    <ol className="mt-1 space-y-0">
      {items.map((item, index) => (
        <li key={`${item.label}-${index}`} className="relative flex gap-4 pb-6 last:pb-0">
          {index < items.length - 1 && (
            <span
              className="absolute left-[13px] top-7 h-[calc(100%-16px)] w-px"
              style={{ background: `linear-gradient(to bottom, ${accent}80, ${accent}12)` }}
            />
          )}
          <span
            className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border text-[13px]"
            style={{ borderColor: `${accent}55`, backgroundColor: `${accent}12` }}
            aria-hidden
          >
            {item.emoji}
          </span>
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em]" style={{ color: accent }}>
              {item.label}
            </p>
            <p className="mt-1 text-[12.5px] leading-[1.65] text-ink/70">{item.line}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/* ------------------------------ answer receipts ------------------------------ */

export type LogicReceipt = {
  question: string;
  answer: string;
  points: Array<{ label: string; value: number }>;
};

export function AnswerLogic({
  receipts,
  accent,
  title = "why this result",
  note = "Every answer points somewhere. This is the exact paper trail your result was built from.",
}: {
  receipts: LogicReceipt[];
  accent: string;
  title?: string;
  note?: string;
}) {
  if (receipts.length === 0) return null;
  return (
    <DetailSection emoji="🧾" eyebrow="the receipts" title={title} note={note}>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {receipts.map((receipt, index) => (
          <article
            key={`${receipt.question}-${index}`}
            className="rounded-2xl border border-ink/12 bg-card/60 p-4"
            style={{ boxShadow: `3px 3px 0 ${accent}0f` }}
          >
            <p className="text-[10px] font-semibold uppercase leading-[1.45] tracking-[0.16em] text-ink/60">
              {receipt.question}
            </p>
            <p className="mt-1.5 text-[12.5px] font-medium leading-[1.5] text-ink/85">“{receipt.answer}”</p>
            {receipt.points.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {receipt.points.map((point) => (
                  <span
                    key={`${point.label}-${point.value}`}
                    className="rounded-full px-2 py-1 text-[10px] font-semibold"
                    style={{ backgroundColor: `${accent}12`, color: accent }}
                  >
                    +{point.value} {point.label}
                  </span>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
    </DetailSection>
  );
}
