import { useSyncExternalStore, type CSSProperties } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowRight, Dice, Lock, Share, Sparkle } from "@/components/icons";
import { Chip, EmojiTile, LinkBtn, Marquee, SectionLabel } from "@/components/ui";
import { categories, games, type GameMeta } from "@/data/games";
import { usePageMeta } from "@/lib/meta";
import { getPlayed, subscribePlayed } from "@/lib/played";

const marqueeItems = [
  "love calculator",
  "aura reader",
  "roast machine",
  "soulmate initials",
  "friend ranker",
  "villain origin",
  "fake headlines",
  "this or that",
];

export function Home() {
  usePageMeta({
    title: "zaho.app — tiny apps. big feelings.",
    description:
      "20 free micro-apps for your group chat: love calculators, aura readers, roasts, quizzes and chaos. No signup, nothing saved, everything shareable.",
  });

  const navigate = useNavigate();
  const played = useSyncExternalStore(subscribePlayed, getPlayed, getPlayed);

  const random = () => {
    const game = games[Math.floor(Math.random() * games.length)];
    navigate(`/g/${game.slug}`);
  };

  return (
    <div>
      {/* ------------------------------- hero ------------------------------- */}
      <section className="relative">
        <div className="grid items-center gap-16 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="flex flex-wrap items-center gap-2"
            >
              <Chip dot="var(--color-success)">20 apps · free · no signup</Chip>
              <Chip>
                <Sparkle className="size-3 text-brand-3" /> 2027 energy
              </Chip>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.05 }}
              className="display mt-8 text-[clamp(3rem,7.4vw,5.25rem)] leading-[0.92] tracking-[-0.045em]"
            >
              Tiny apps.
              <br />
              <span className="grad-text">Big feelings.</span>
              <br />
              Zero chill.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.12 }}
              className="mt-6 max-w-[52ch] text-[15px] leading-[1.7] text-cream/70 sm:text-base"
            >
              Twenty unserious things to do with your group chat. Calculate love, read your aura, roast a friend,
              or build a quiz that ends a friendship. Everything runs on your phone and turns into a shareable card.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.18 }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <LinkBtn to="/g/love" variant="primary" size="lg" arrow>
                Start with love
              </LinkBtn>
              <a href="#apps">
                <span className="btn-sheen inline-flex h-14 items-center justify-center gap-2 rounded-2xl border border-white/14 bg-white/[0.05] px-8 text-[15px] font-semibold transition hover:bg-white/[0.09]">
                  Browse all 20
                </span>
              </a>
            </motion.div>
          </div>

          <div className="lg:col-span-5">
            <HeroStickers />
          </div>
        </div>
      </section>

      <div className="mt-16 border-y border-white/12">
        <Marquee items={marqueeItems} accent="var(--color-brand)" />
      </div>

      {/* ------------------------------- how ------------------------------- */}
      <section id="how" className="scroll-mt-28 pt-24 sm:pt-32">
        <SectionLabel accent="var(--color-info)">How it works</SectionLabel>
        <div className="grid gap-6 sm:grid-cols-3">
          {[
            { n: "01", t: "Pick an app", d: "Twenty of them. No downloads, no account, no newsletter.", e: "🎯" },
            { n: "02", t: "Answer 1–6 things", d: "A name, a birthday, or a few suspiciously accurate questions.", e: "✍️" },
            { n: "03", t: "Share the damage", d: "Get a 1080 × 1350 card for your story, feed or group chat.", e: "📲" },
          ].map((step, i) => (
            <motion.div
              key={step.n}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45, delay: i * 0.06 }}
              className="rounded-3xl border border-white/12 bg-white/[0.04] p-6"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] tracking-[0.2em] text-cream/70">{step.n}</span>
                <span className="text-xl">{step.e}</span>
              </div>
              <h3 className="display mt-6 text-xl">{step.t}</h3>
              <p className="mt-2 text-[13px] leading-[1.7] text-cream/65">{step.d}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ------------------------------- apps ------------------------------- */}
      <section id="apps" className="scroll-mt-24 pt-24 sm:pt-32">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-8">
          <div>
            <SectionLabel accent="var(--color-brand)">The collection</SectionLabel>
            <h2 className="display max-w-xl text-[clamp(2rem,4vw,3rem)]">What are we ruining today?</h2>
          </div>
          <p className="max-w-sm text-[13px] leading-[1.7] text-cream/65">
            {played.length > 0
              ? `${played.length} of 20 unlocked. The other ${20 - played.length} are waiting to be screenshotted.`
              : "Played apps get a check mark. No accounts, we just remember it in this browser."}
          </p>
        </div>

        <div className="space-y-16">
          {categories.map((category) => {
            const list = games.filter((g) => g.category === category.id);
            return (
              <div key={category.id} id={category.id} className="scroll-mt-28">
                <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="size-2 rounded-full" style={{ backgroundColor: category.accent }} />
                    <h3 className="display text-xl">{category.label}</h3>
                    <span className="text-[11px] text-cream/70">{list.length} apps</span>
                  </div>
                  <p className="text-[12px] text-cream/70">{category.blurb}</p>
                </div>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-12">
                  {list.map((game) => (
                    <GameCard key={game.slug} game={game} played={played.includes(game.slug)} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ------------------------------- privacy ------------------------------- */}
      <section id="privacy" className="scroll-mt-24 pt-24 sm:pt-32">
        <div className="glass relative overflow-hidden rounded-[32px] p-8 sm:p-12">
          <div className="pointer-events-none absolute -right-24 -top-24 size-64 rounded-full bg-success/10 blur-3xl" />
          <div className="flex flex-col gap-10 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-lg">
              <Chip dot="var(--color-success)" className="mb-6">
                Privacy, but actually
              </Chip>
              <h2 className="display text-[clamp(1.75rem,3vw,2.5rem)]">
                No accounts. No database. <span className="grad-text">No server.</span>
              </h2>
              <p className="mt-4 text-[14px] leading-[1.7] text-cream/65">
                Every result is calculated in your browser from the names you type. There is no backend, no login and
                no analytics profile. Share links carry the names in the URL so a friend can see the same result —
                nothing is stored on a machine you don't own.
              </p>
            </div>
            <div className="grid gap-3 text-[13px] text-cream/75 sm:min-w-[280px]">
              {[
                { icon: <Lock className="size-4" />, text: "Runs 100% on your device" },
                { icon: <Share className="size-4" />, text: "Share links carry only names" },
                { icon: <Sparkle className="size-4" />, text: "Photos never get uploaded" },
              ].map((item) => (
                <div key={item.text} className="flex items-center gap-3 rounded-2xl border border-white/12 bg-white/[0.04] px-4 py-4">
                  <span className="text-success">{item.icon}</span>
                  {item.text}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------- cta ------------------------------- */}
      <section className="pt-24 sm:pt-32">
        <div className="relative overflow-hidden rounded-[32px] border border-white/12 bg-[linear-gradient(130deg,oklch(0.22_0.04_300)_0%,oklch(0.18_0.025_300)_52%,oklch(0.17_0.02_20)_100%)] px-8 py-20 text-center sm:px-12 sm:py-24">
          <div className="pointer-events-none absolute inset-x-0 -top-32 mx-auto size-[420px] rounded-full bg-brand-2/15 blur-[90px]" />
          <div className="pointer-events-none absolute inset-x-0 -bottom-40 mx-auto size-[360px] rounded-full bg-brand/10 blur-[100px]" />
          <p className="relative text-[11px] font-semibold uppercase tracking-[0.28em] text-cream/70">One tap, zero consequences</p>
          <h2 className="display relative mx-auto mt-6 max-w-2xl text-[clamp(2.25rem,5vw,3.5rem)]">
            Ruin a group chat <span className="font-serif font-normal italic">responsibly.</span>
          </h2>
          <p className="relative mx-auto mt-4 max-w-md text-[14px] leading-[1.7] text-cream/65">
            Start with a love score. Leave with a villain origin story. Either way, someone is getting screenshotted.
          </p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-4">
            <button
              type="button"
              onClick={random}
              className="btn-sheen inline-flex h-14 items-center gap-2.5 rounded-2xl bg-cream px-8 text-[15px] font-semibold text-ink transition hover:bg-white"
            >
              <span className="relative z-[2] inline-flex items-center gap-2.5">
                <Dice className="size-4" /> Pick a random app
              </span>
            </button>
            <LinkBtn to="/g/who-knows-me" variant="soft" size="lg">
              Build a friend quiz
            </LinkBtn>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ------------------------------ game card ------------------------------ */

function GameCard({ game, played }: { game: GameMeta; played: boolean }) {
  const index = games.indexOf(game) + 1;
  return (
    <div className="lg:col-span-4">
      <Link
        to={`/g/${game.slug}`}
        className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/12 bg-white/[0.04] p-6 transition duration-300 hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.06]"
        style={{ "--accent": game.accent } as CSSProperties}
      >
        <div
          className="pointer-events-none absolute -right-12 -top-14 size-40 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-40"
          style={{ backgroundColor: game.accent }}
        />
        <div className="relative flex items-start justify-between">
          <div className="flex items-center gap-3">
            <EmojiTile emoji={game.emoji} accent={game.accent} size="sm" />
            <span className="font-mono text-[10px] tracking-[0.18em] text-cream/65">{String(index).padStart(2, "0")}</span>
          </div>
          <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-cream/65">
            {played && <span className="size-1.5 rounded-full bg-success" />}
            {played ? "played" : game.time}
          </span>
        </div>

        <h4 className="display relative mt-6 text-[20px] leading-tight transition-colors group-hover:text-white">{game.title}</h4>
        <p className="relative mt-2 line-clamp-2 text-[13px] leading-[1.65] text-cream/65">{game.tagline}</p>

        <div className="relative mt-auto flex items-center justify-between pt-6">
          <div className="flex flex-wrap gap-2">
            {game.tags.map((tag) => (
              <span key={tag} className="rounded-full border border-white/12 px-2 py-0.5 text-[10px] text-cream/70">
                {tag}
              </span>
            ))}
          </div>
          <span
            className="grid size-10 place-items-center rounded-full border border-white/12 bg-white/[0.04] text-cream/70 transition duration-300 group-hover:border-transparent group-hover:bg-white group-hover:text-ink"
          >
            <ArrowRight className="size-4" />
          </span>
        </div>
        <span
          className="pointer-events-none absolute bottom-0 left-0 h-[2px] w-0 transition-all duration-500 group-hover:w-full"
          style={{ background: `linear-gradient(90deg, ${game.accent}, transparent)` }}
        />
      </Link>
    </div>
  );
}

/* ------------------------------ hero visuals ------------------------------ */

function HeroStickers() {
  return (
    <div className="relative mx-auto h-[340px] w-full max-w-[420px] sm:h-[440px]">
      <div className="absolute inset-8 rounded-full border border-dashed border-white/12 animate-spin-slow" />
      <div className="absolute left-1/2 top-1/2 size-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-2/15 blur-[80px]" />

      <Sticker
        className="left-0 top-12 w-[168px] rotate-[-7deg] sm:top-8 sm:w-[220px]"
        delay="0s"
        tilt="-7deg"
        accent="var(--color-brand)"
      >
        <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-rose-200/75">love scan</p>
        <p className="display mt-2 text-[46px] leading-none sm:text-[54px]">97%</p>
        <p className="mt-1 text-[11px] font-medium text-cream/85">Aditi + Rahul</p>
        <p className="mt-1 text-[10px] text-rose-200/70">made for each other ❤️</p>
      </Sticker>

      <Sticker
        className="right-0 top-0 w-[158px] rotate-[6deg] sm:w-[205px]"
        delay="-2.4s"
        tilt="6deg"
        accent="#a78bfa"
      >
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-xl bg-violet-400/20 text-base">🧠</span>
          <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-violet-200/70">your type</p>
        </div>
        <p className="display mt-4 text-[17px] leading-[1.05] sm:text-[19px]">Professional Overthinker</p>
        <div className="mt-3 space-y-1.5">
          <div className="h-1 w-full rounded-full bg-white/12">
            <div className="h-full w-[86%] rounded-full bg-violet-300" />
          </div>
          <div className="h-1 w-[72%] rounded-full bg-white/12">
            <div className="h-full w-[72%] rounded-full bg-violet-300/70" />
          </div>
        </div>
      </Sticker>

      <Sticker
        className="bottom-0 left-5 w-[150px] rotate-[3deg] sm:left-10 sm:w-[190px]"
        delay="-4.8s"
        tilt="3deg"
        accent="#c084fc"
      >
        <div className="flex items-center gap-2.5">
          <span className="size-9 rounded-full bg-[radial-gradient(circle_at_30%_30%,#f0abfc,#7e22ce)] shadow-[0_0_24px_#c084fc]" />
          <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-violet-200/70">aura</p>
        </div>
        <p className="display mt-3 text-[16px] sm:text-[17px]">Purple Aura</p>
        <p className="mt-1 text-[10px] text-violet-200/70">mysterious energy 💜</p>
      </Sticker>

      <div className="absolute bottom-4 right-0 hidden items-center gap-1.5 rounded-full border border-white/12 bg-black/40 px-3 py-2 text-[9px] uppercase tracking-[0.16em] text-cream/70 backdrop-blur sm:flex">
        <Sparkle className="size-2.5 text-brand-3" /> swipe, screenshot, send
      </div>
    </div>
  );
}

function Sticker({
  children,
  className,
  accent,
  delay,
  tilt,
}: {
  children: React.ReactNode;
  className?: string;
  accent: string;
  delay: string;
  tilt: string;
}) {
  return (
    <div
      className={`animate-float absolute rounded-2xl border border-white/12 bg-ink-card/90 p-4 shadow-[0_30px_70px_-30px_rgba(0,0,0,0.95)] backdrop-blur-md ${className ?? ""}`}
      style={
        {
          "--tilt": tilt,
          animationDelay: delay,
          borderTopColor: `${accent}55`,
          boxShadow: `0 30px 70px -30px #000, 0 0 0 1px ${accent}22 inset`,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}
