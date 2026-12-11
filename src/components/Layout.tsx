import { useSyncExternalStore, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { Background } from "@/components/Background";
import { Dice } from "@/components/icons";
import { games } from "@/data/games";
import { getPlayed, subscribePlayed } from "@/lib/played";
import { getStreak, subscribeStreak } from "@/lib/streak";

function usePlayedCount() {
  return useSyncExternalStore(subscribePlayed, getPlayed, getPlayed).length;
}

function useStreakCount() {
  return useSyncExternalStore(subscribeStreak, getStreak, getStreak).count;
}

export function Layout({ children }: { children: ReactNode }) {
  const played = usePlayedCount();
  const streak = useStreakCount();
  const navigate = useNavigate();

  const random = () => {
    const game = games[Math.floor(Math.random() * games.length)];
    navigate(`/g/${game.slug}`);
  };

  return (
    <div className="relative min-h-screen">
      <Background />

      <header className="fixed inset-x-0 top-0 z-50">
        <div className="mx-auto max-w-[1200px] px-6 pt-4 lg:px-8">
          <div className="glass flex items-center justify-between rounded-2xl px-4 py-2 shadow-[0_18px_40px_-30px_rgba(23,17,31,0.45)]">
            <Link to="/" className="group flex items-center gap-2.5">
              <span className="grid size-10 place-items-center rounded-xl bg-[linear-gradient(140deg,var(--color-brand),var(--color-brand-2))] text-[19px] font-extrabold tracking-tighter text-paper shadow-[0_8px_24px_-10px_oklch(0.55_0.21_8/0.7)]">
                z
              </span>
              <span className="display text-[19px] tracking-tight">
                zaho<span className="text-brand">.</span>
              </span>
            </Link>

            <nav className="hidden items-center gap-1 text-[13px] text-ink/65 sm:flex">
              <a href="/#apps" className="rounded-full px-3 py-2 transition hover:bg-ink/[0.06] hover:text-ink">
                All apps
              </a>
              <a href="/#drop" className="rounded-full px-3 py-2 transition hover:bg-ink/[0.06] hover:text-ink">
                Today’s drop
              </a>
            </nav>

            <div className="flex items-center gap-2">
              {streak > 0 && (
                <span className="hidden items-center gap-1.5 rounded-full border border-ink/12 bg-brand-3 px-3 py-1.5 text-[11px] font-semibold text-ink sm:inline-flex">
                  🔥 {streak} day{streak === 1 ? "" : "s"}
                </span>
              )}
              {played > 0 && (
                <span className="hidden items-center gap-1.5 rounded-full border border-ink/12 bg-card/70 px-3 py-1.5 text-[11px] font-medium text-ink/70 md:inline-flex">
                  <span className="size-1.5 rounded-full bg-success" />
                  {played}/20 played
                </span>
              )}
              <motion.button
                whileHover={{ rotate: 12, scale: 1.04 }}
                whileTap={{ scale: 0.94 }}
                onClick={random}
                aria-label="Open a random app"
                className="inline-flex size-10 items-center justify-center rounded-xl border border-ink/12 bg-ink/[0.05] text-ink/80 transition hover:bg-ink/[0.1] hover:text-ink"
              >
                <Dice className="size-4" />
              </motion.button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1200px] px-6 pb-32 pt-32 lg:px-8">{children}</main>

      <footer className="relative border-t border-ink/12">
        <div className="mx-auto max-w-[1200px] px-6 py-16 lg:px-8">
          <div className="flex flex-col gap-10 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-xs">
              <div className="display flex items-center gap-2 text-xl">
                <span className="grid size-7 place-items-center rounded-lg bg-[linear-gradient(140deg,var(--color-brand),var(--color-brand-2))] text-[15px] font-extrabold text-paper">
                  z
                </span>
                zaho<span className="text-brand">.</span>
              </div>
              <p className="mt-4 text-[12px] leading-[1.7] text-ink/70">
                Twenty tiny apps for the group chat. Built for screenshots, not for data collection.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-x-12 gap-y-3 text-[12px] text-ink/65 sm:gap-x-20">
              <a href="/#apps" className="transition hover:text-ink">
                All 20 apps
              </a>
              <a href="/#drop" className="transition hover:text-ink">
                Today’s drop
              </a>
              <a href="/#privacy" className="transition hover:text-ink">
                Privacy
              </a>
              <Link to="/g/who-knows-me" className="transition hover:text-ink">
                Make a quiz
              </Link>
            </div>
          </div>

          <div className="mt-12 flex flex-col gap-2 border-t border-ink/12 pt-6 text-[11px] text-ink/65 sm:flex-row sm:items-center sm:justify-between">
            <span>© {new Date().getFullYear()} zaho.app — for entertainment only. Not therapy, not science.</span>
            <span>no accounts · no server · no nonsense</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
