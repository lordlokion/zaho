import { useSyncExternalStore, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { Background } from "@/components/Background";
import { Dice } from "@/components/icons";
import { games } from "@/data/games";
import { getPlayed, subscribePlayed } from "@/lib/played";

function usePlayedCount() {
  return useSyncExternalStore(subscribePlayed, getPlayed, getPlayed).length;
}

export function Layout({ children }: { children: ReactNode }) {
  const played = usePlayedCount();
  const navigate = useNavigate();

  const random = () => {
    const game = games[Math.floor(Math.random() * games.length)];
    navigate(`/g/${game.slug}`);
  };

  return (
    <div className="relative min-h-screen">
      <Background />

      <header className="fixed inset-x-0 top-0 z-50">
        <div className="mx-auto max-w-5xl px-4 pt-4 sm:px-6">
          <div className="glass flex items-center justify-between rounded-2xl px-3 py-2.5 shadow-[0_18px_50px_-24px_rgba(0,0,0,0.9)] sm:px-4">
            <Link to="/" className="group flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-fuchsia-400 via-rose-400 to-amber-300 text-[19px] font-extrabold tracking-tighter text-ink shadow-[0_8px_24px_-8px_#e879f9]">
                z
              </span>
              <span className="display text-[19px] tracking-tight">
                zaho<span className="text-fuchsia-400">.</span>
              </span>
            </Link>

            <nav className="hidden items-center gap-1 text-[13px] text-cream/60 sm:flex">
              <a href="/#apps" className="rounded-full px-3 py-2 transition hover:bg-white/5 hover:text-cream">
                All apps
              </a>
              <a href="/#how" className="rounded-full px-3 py-2 transition hover:bg-white/5 hover:text-cream">
                How it works
              </a>
            </nav>

            <div className="flex items-center gap-2">
              {played > 0 && (
                <span className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-cream/55 sm:inline-flex">
                  <span className="size-1.5 rounded-full bg-emerald-400" />
                  {played}/20 played
                </span>
              )}
              <motion.button
                whileHover={{ rotate: 12, scale: 1.04 }}
                whileTap={{ scale: 0.94 }}
                onClick={random}
                aria-label="Open a random app"
                className="inline-flex size-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-cream/75 transition hover:bg-white/10 hover:text-cream"
              >
                <Dice className="size-4" />
              </motion.button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 pb-24 pt-28 sm:px-6 sm:pt-32">{children}</main>

      <footer className="relative border-t border-white/8">
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
          <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-xs">
              <div className="display flex items-center gap-2 text-xl">
                <span className="grid size-7 place-items-center rounded-lg bg-gradient-to-br from-fuchsia-400 to-amber-300 text-[15px] font-extrabold text-ink">
                  z
                </span>
                zaho<span className="text-fuchsia-400">.</span>
              </div>
              <p className="mt-3 text-[12px] leading-relaxed text-cream/40">
                Twenty tiny apps for the group chat. Built for screenshots, not for data collection.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-x-10 gap-y-2 text-[12px] text-cream/45 sm:gap-x-16">
              <a href="/#apps" className="transition hover:text-cream">
                All 20 apps
              </a>
              <a href="/#how" className="transition hover:text-cream">
                How it works
              </a>
              <a href="/#privacy" className="transition hover:text-cream">
                Privacy
              </a>
              <Link to="/g/who-knows-me" className="transition hover:text-cream">
                Make a quiz
              </Link>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-2 border-t border-white/8 pt-5 text-[11px] text-cream/25 sm:flex-row sm:items-center sm:justify-between">
            <span>© {new Date().getFullYear()} zaho.app — for entertainment only. Not therapy, not science.</span>
            <span>no accounts · no server · no nonsense</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
