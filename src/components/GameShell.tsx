import { motion } from "motion/react";
import type { CSSProperties, ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Lock } from "@/components/icons";
import { Chip, EmojiTile } from "@/components/ui";
import { usePageMeta } from "@/lib/meta";
import { games, type GameMeta } from "@/data/games";

export function GameShell({ game, children }: { game: GameMeta; children: ReactNode }) {
  usePageMeta({ title: `${game.title} — zaho.app`, description: game.tagline });

  return (
    <div style={{ "--accent": game.accent } as CSSProperties} className="mx-auto w-full max-w-3xl">
      <div className="mb-12 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-[12px] font-medium text-cream/65 transition hover:text-cream"
        >
          <ArrowLeft className="size-4" />
          all 20 apps
        </Link>
        <Chip dot={game.accent}>{game.time} · no signup</Chip>
      </div>

      <header>
        <div className="flex items-start gap-4">
          <EmojiTile emoji={game.emoji} accent={game.accent} size="lg" />
          <div>
            <h1 className="display text-[34px] leading-[1.02] sm:text-[52px]">{game.title}</h1>
            <p className="mt-4 max-w-xl text-[15px] leading-[1.7] text-cream/70">{game.tagline}</p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <Chip>{game.categoryLabel}</Chip>
          <Chip>
            <Lock className="mr-0.5 size-3" /> runs in your browser
          </Chip>
          <div className="hidden items-center gap-2 sm:flex">
            {game.tags.slice(0, 2).map((tag) => (
              <Chip key={tag}>{tag}</Chip>
            ))}
          </div>
        </div>
      </header>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="mt-12"
      >
        {children}
      </motion.div>

      <MoreApps current={game.slug} />
    </div>
  );
}

function MoreApps({ current }: { current: string }) {
  const start = games.findIndex((g) => g.slug === current) + 1;
  const picks = [0, 1, 2].map((i) => games[(start + i) % games.length]);
  return (
    <section className="mt-24 border-t border-white/12 pt-12">
      <p className="mb-6 text-[11px] font-semibold uppercase tracking-[0.24em] text-cream/70">Keep going</p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {picks.map((item) => {
          return (
            <Link
              key={item.slug}
              to={`/g/${item.slug}`}
              className="group flex min-w-0 items-center gap-3 rounded-2xl border border-white/12 bg-white/[0.04] p-4 transition hover:border-white/20 hover:bg-white/[0.06]"
            >
              <EmojiTile emoji={item.emoji} accent={item.accent} size="sm" />
              <span className="min-w-0">
                <span className="block truncate text-[13px] font-medium text-cream/85">{item.title}</span>
                <span className="block truncate text-[11px] text-cream/70">{item.tagline}</span>
              </span>
            </Link>
          );
        })}
      </div>
      <p className="mt-8 text-center text-[11px] text-cream/65">
        Everything is calculated on your device. Nothing is uploaded, stored, or sold.
      </p>
    </section>
  );
}
