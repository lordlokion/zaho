import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CardKicker, CardSticker, CardSub, CardTitle, ShareCard } from "@/components/ShareCard";
import { FormPanel, Scanning } from "@/components/forms";
import { ResultStage } from "@/components/ResultStage";
import { Dots } from "@/components/ui";
import { useFlow, useMountParams } from "@/lib/flow";
import { celebrate } from "@/lib/celebrate";
import { pct, tally, type Question } from "@/lib/tally";
import { clearParams, setParams } from "@/lib/url";

const accent = "#a78bfa";

type ThId = "romantic" | "gremlin" | "strategist" | "homebody" | "main" | "balanced";

const types: Record<ThId, { title: string; emoji: string; line: string; tag: string; read: string }> = {
  romantic: {
    title: "Romantic Realist",
    emoji: "❤️",
    line: "You believe in love, but you also believe in reading the room.",
    tag: "hopeless, but informed",
    read: "You'll plan the perfect date and still be surprised when it works. Your friends come to you for relationship advice you're technically not qualified to give.",
  },
  gremlin: {
    title: "Chaos Gremlin",
    emoji: "😈",
    line: "You picked the fun option every single time and we respect it.",
    tag: "a little unwell, in a fun way",
    read: "You are the reason the plan changed at 11pm and the reason it was better. You don't avoid consequences; you befriend them.",
  },
  strategist: {
    title: "Soft-Hearted Strategist",
    emoji: "🧠",
    line: "You have a five-year plan and a playlist for every outcome.",
    tag: "emotional spreadsheet",
    read: "You care deeply and you've already thought through every branch of the conversation. Your notes app is a legal document at this point.",
  },
  homebody: {
    title: "Certified Homebody",
    emoji: "🛋️",
    line: "Your ideal plan is no plan, in a place you already know.",
    tag: "cancelling plans, happily",
    read: "You're not anti-social, you're pro-comfort. Your home is a personality and everyone wants an invite to it.",
  },
  main: {
    title: "Main Character",
    emoji: "💅",
    line: "The story follows you. You've accepted this. So has everyone else.",
    tag: "camera-ready at all times",
    read: "You have a strong point of view and excellent timing. You will turn a Tuesday into an anecdote and a stranger into a best friend.",
  },
  balanced: {
    title: "Balanced Menace",
    emoji: "⚖️",
    line: "Somehow you picked the healthy option and the unhinged one equally.",
    tag: "dangerously well-adjusted",
    read: "You can read the room and still choose chaos. People describe you as 'a lot, but in a good way' and they mean it.",
  },
};

const questions: Question<ThId>[] = [
  {
    q: "Love or money?",
    options: [
      { label: "Love", scores: { romantic: 2, balanced: 1 } },
      { label: "Money", scores: { strategist: 2, main: 1 } },
    ],
  },
  {
    q: "Beach or mountains?",
    options: [
      { label: "Beach", scores: { main: 2, gremlin: 1 } },
      { label: "Mountains", scores: { homebody: 2, romantic: 1 } },
    ],
  },
  {
    q: "Night out or cozy in?",
    options: [
      { label: "Night out", scores: { gremlin: 2, main: 1 } },
      { label: "Cozy in", scores: { homebody: 2, romantic: 1 } },
    ],
  },
  {
    q: "Text first or wait?",
    options: [
      { label: "Text first", scores: { romantic: 2, main: 1 } },
      { label: "Wait", scores: { strategist: 2, homebody: 1 } },
    ],
  },
  {
    q: "Cats or dogs?",
    options: [
      { label: "Cats", scores: { strategist: 2, homebody: 1 } },
      { label: "Dogs", scores: { romantic: 2, gremlin: 1 } },
    ],
  },
  {
    q: "Sweet or savoury?",
    options: [
      { label: "Sweet", scores: { romantic: 2, balanced: 1 } },
      { label: "Savoury", scores: { gremlin: 2, strategist: 1 } },
    ],
  },
  {
    q: "Plan everything or wing it?",
    options: [
      { label: "Plan everything", scores: { strategist: 2, homebody: 1 } },
      { label: "Wing it", scores: { gremlin: 2, main: 1 } },
    ],
  },
  {
    q: "Fame or peace?",
    options: [
      { label: "Fame", scores: { main: 2, gremlin: 1 } },
      { label: "Peace", scores: { homebody: 2, balanced: 1 } },
    ],
  },
];

const pairNames = ["love or money", "beach or mountains", "night out or cozy in", "text first or wait", "cats or dogs", "sweet or savoury", "plan it or wing it", "fame or peace"];

type Result = ReturnType<typeof compute>;

function compute(choices: number[]) {
  const seed = choices.join("-") + "|thisorthat";
  const { winner, scores, total } = tally(questions, choices, seed);
  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  return {
    id: winner,
    meta: types[winner],
    choices,
    bars: sorted.slice(0, 3).map(([id, value]) => ({ label: types[id as ThId].title, value: pct(value, total) })),
  };
}

export default function ThisOrThat() {
  const params = useMountParams(["c"]);
  const [choices, setChoices] = useState<number[]>([]);
  const [result, setResult] = useState<Result | null>(null);
  const { phase, reveal, reset } = useFlow(params ? "result" : "form");

  useEffect(() => {
    if (!params?.c) return;
    const parsed = params.c.split("-").map(Number);
    if (parsed.length === questions.length && parsed.every((n) => n === 0 || n === 1)) {
      setChoices(parsed);
      setResult(compute(parsed));
    }
  }, [params]);

  useEffect(() => {
    if (phase === "result" && result) setParams({ c: choices.join("-") });
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (choice: number) => {
    const next = [...choices, choice];
    setChoices(next);
    if (next.length === questions.length) {
      reveal(() => {
        setResult(compute(next));
        celebrate(["#a78bfa", "#c084fc", "#f0abfc", "#fde68a"]);
      }, 1200);
    }
  };

  const restart = () => {
    clearParams();
    reset();
    setChoices([]);
    setResult(null);
  };

  if (phase === "loading") {
    return <Scanning accent={accent} lines={["Tallying your choices…", "Judging them, gently…", "Finding your type…", "Preparing the card…"]} />;
  }

  if (phase === "result" && result) {
    const meta = result.meta;
    return (
      <ResultStage
        accent={accent}
        slug="this-or-that"
        caption={`I'm a ${meta.title} ${meta.emoji} — eight choices, one mildly accurate verdict. Play on zaho.app`}
        onAgain={restart}
        card={
          <ShareCard accent={accent} emoji="⚖️" index={18} slug="this-or-that">
            <CardKicker accent={accent}>this or that · verdict</CardKicker>
            <CardTitle size={66}>
              {meta.emoji} {meta.title}
            </CardTitle>
            <CardSub>{meta.line}</CardSub>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {result.choices.map((choice, i) => {
                const option = questions[i].options[choice];
                return (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "12px 16px",
                      borderRadius: 14,
                      border: "1px solid #ffffff14",
                      background: "#ffffff08",
                      fontSize: 21,
                      color: "#f7f2e9bb",
                    }}
                  >
                    <span style={{ color: accent, fontSize: 17 }}>{String(i + 1).padStart(2, "0")}</span>
                    {option.label}
                  </div>
                );
              })}
            </div>
            <CardSticker accent={accent}>{meta.tag}</CardSticker>
          </ShareCard>
        }
      >
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <div className="rounded-3xl border border-violet-300/15 bg-violet-300/[0.04] p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/35">The read</p>
            <p className="mt-2 text-[13px] leading-relaxed text-cream/65">{meta.read}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {result.bars.map((bar) => (
                <span key={bar.label} className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10.5px] text-cream/45">
                  {bar.label} {bar.value}%
                </span>
              ))}
            </div>
          </div>
          <div className="rounded-3xl border border-violet-300/15 bg-violet-300/[0.04] p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/35">Your picks</p>
            <ul className="mt-2.5 space-y-2">
              {pairNames.map((pair, i) => (
                <li key={pair} className="flex items-center justify-between gap-3 border-b border-white/8 pb-1.5 text-[12px] last:border-0">
                  <span className="text-cream/35">{pair}</span>
                  <span className="text-cream/70">{questions[i].options[result.choices[i]].label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </ResultStage>
    );
  }

  const index = Math.min(choices.length, questions.length - 1);
  const question = questions[index];

  return (
    <FormPanel accent={accent}>
      <div className="mb-6 flex items-center justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-cream/40">
          Pick one · {index + 1} / {questions.length}
        </p>
        <Dots count={questions.length} active={index} accent={accent} />
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
        >
          <h2 className="display text-center text-2xl sm:text-3xl">{question.q}</h2>
          <div className="mt-6 grid grid-cols-2 gap-3">
            {question.options.map((option, oi) => (
              <motion.button
                key={option.label}
                type="button"
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => choose(oi)}
                className="group relative flex flex-col items-center gap-3 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-7 transition hover:border-white/25 hover:bg-white/[0.08]"
              >
                <span className="text-4xl">{oi === 0 ? emojiFor(index, 0) : emojiFor(index, 1)}</span>
                <span className="text-[14px] font-semibold">{option.label}</span>
                <span className="text-[10px] uppercase tracking-[0.18em] text-cream/25">pick me</span>
                <span
                  className="absolute inset-x-0 bottom-0 h-[2px] w-0 transition-all duration-300 group-hover:w-full"
                  style={{ background: accent }}
                />
              </motion.button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
      <p className="mt-5 text-center text-[11px] text-cream/30">No wrong answers. Only revealing ones.</p>
    </FormPanel>
  );
}

const pairEmojis: Array<[string, string]> = [
  ["❤️", "💰"],
  ["🏖️", "🏔️"],
  ["🪩", "🛋️"],
  ["💬", "🕰️"],
  ["🐈", "🐕"],
  ["🍰", "🍟"],
  ["🗓️", "🎲"],
  ["🌟", "🕊️"],
];

function emojiFor(pair: number, side: number): string {
  return pairEmojis[pair]?.[side] ?? "•";
}
