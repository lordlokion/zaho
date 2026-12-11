import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Avatar } from "@/components/Avatar";
import { CardKicker, CardSticker, CardSub, CardTitle, ShareCard } from "@/components/ShareCard";
import { FormPanel, Scanning } from "@/components/forms";
import { ResultStage } from "@/components/ResultStage";
import { Btn, Dots, StatBar } from "@/components/ui";
import { useFlow, useMountParams } from "@/lib/flow";
import { celebrate } from "@/lib/celebrate";
import { pct, tally, type Question } from "@/lib/tally";
import { clearParams, setParams } from "@/lib/url";

const accent = "#34d399";

type CharId = "nova" | "kaito" | "mira" | "onyx" | "luma" | "tofu" | "sable" | "pip";

type Character = {
  name: string;
  role: string;
  quote: string;
  palette: [string, string];
  variant: number;
  element: string;
  powers: string[];
  flaw: string;
  bio: string;
};

const characters: Record<CharId, Character> = {
  nova: {
    name: "Nova Vale",
    role: "The Cosmic Wanderer",
    quote: "I've seen three futures. You were in all of them.",
    palette: ["#6366f1", "#22d3ee"],
    variant: 0,
    element: "starlight",
    powers: ["folds space when bored", "remembers every timeline", "impossible to surprise"],
    flaw: "cares about the future more than the present",
    bio: "Arrived from a dying star with one suitcase and no plan. Somehow the most emotionally stable person in the room.",
  },
  kaito: {
    name: "Kaito Ren",
    role: "The Quiet Storm",
    quote: "I don't need an army. I need one honest reason.",
    palette: ["#0f172a", "#7c3aed"],
    variant: 1,
    element: "storm",
    powers: ["silent footsteps", "perfect aim", "one-line comebacks"],
    flaw: "would rather disappear than explain",
    bio: "Speaks once per episode and somehow gets the best line. Has a tragic backstory he refuses to discuss over dinner.",
  },
  mira: {
    name: "Mira Sol",
    role: "The Sunlit Trickster",
    quote: "Relax. The plan is 40% real and 100% happening.",
    palette: ["#f59e0b", "#f43f5e"],
    variant: 2,
    element: "sunfire",
    powers: ["talks anyone into anything", "never gets caught", "excellent at cards"],
    flaw: "treats consequences like a rumour",
    bio: "The reason the heist worked, the reason the guards were distracted, and the reason nobody is allowed to leave her alone with a map.",
  },
  onyx: {
    name: "Detective Onyx",
    role: "The Night Owl",
    quote: "Everyone has a tell. Yours is that smile.",
    palette: ["#1e1b4b", "#0ea5e9"],
    variant: 3,
    element: "shadow",
    powers: ["reads a room in four seconds", "never sleeps", "knows your search history"],
    flaw: "trusts evidence, not people",
    bio: "Works the night shift in a city that never confesses. Keeps a notebook of everyone's small lies, including their own.",
  },
  luma: {
    name: "Luma",
    role: "The Glitch Angel",
    quote: "I'm not broken. I'm just running newer software.",
    palette: ["#ec4899", "#8b5cf6"],
    variant: 4,
    element: "signal",
    powers: ["walks through firewalls", "hears Wi-Fi", "cannot be photographed clearly"],
    flaw: "feels everything at 4x speed",
    bio: "Half angel, half buffering icon. Appears when the plot needs saving and leaves before anyone can ask a follow-up question.",
  },
  tofu: {
    name: "Rex “Tofu” Tanaka",
    role: "The Lovable Tank",
    quote: "I don't start fights. I finish snacks.",
    palette: ["#f97316", "#facc15"],
    variant: 5,
    element: "earth",
    powers: ["unbreakable hugs", "carries the whole team", "never loses an appetite"],
    flaw: "too forgiving, especially of villains",
    bio: "Six-foot-four of pure golden retriever. Has been the emotional support for three separate chosen ones and expects nothing in return.",
  },
  sable: {
    name: "Sable",
    role: "The Velvet Villain",
    quote: "I'd never betray you. Publicly.",
    palette: ["#7f1d1d", "#111827"],
    variant: 6,
    element: "velvet",
    powers: ["weaponised manners", "perfect timing", "extremely good at leaving"],
    flaw: "needs the last word and the last laugh",
    bio: "Dresses like a merger, schemes like a hobby. Genuinely fond of exactly two people and deeply annoyed about it.",
  },
  pip: {
    name: "Pip",
    role: "The Chaos Sprite",
    quote: "Oops is a full sentence.",
    palette: ["#10b981", "#a3e635"],
    variant: 7,
    element: "mayhem",
    powers: ["appears exactly where they shouldn't", "unlicensed shapeshifting", "immune to awkward silences"],
    flaw: "consequences are a tomorrow problem",
    bio: "Pocket-sized agent of chaos with no known origin. The plot would be fine without them. It would also be boring.",
  },
};

const questions: Question<CharId>[] = [
  {
    q: "A door appears in your room at midnight.",
    options: [
      { label: "Open it immediately", scores: { nova: 2, pip: 1 } },
      { label: "Listen for a full minute first", scores: { onyx: 2, kaito: 1 } },
      { label: "Knock politely. It might be someone's house.", scores: { mira: 2, luma: 1 } },
      { label: "Kick it open and see what happens", scores: { sable: 2, tofu: 1 } },
    ],
  },
  {
    q: "Pick your weapon.",
    options: [
      { label: "A blade nobody else can lift", scores: { kaito: 2, sable: 1 } },
      { label: "A very old, very illegal book", scores: { onyx: 2, mira: 1 } },
      { label: "Pure chaos and a good pair of shoes", scores: { pip: 2, luma: 1 } },
      { label: "These hands", scores: { tofu: 2, nova: 1 } },
    ],
  },
  {
    q: "In the group, you're the one who…",
    options: [
      { label: "Makes the plan and takes the credit", scores: { nova: 2, sable: 1 } },
      { label: "Says nothing, notices everything", scores: { kaito: 2, onyx: 1 } },
      { label: "Keeps everyone fed and alive", scores: { tofu: 2, mira: 1 } },
      { label: "Presses the button nobody asked about", scores: { pip: 2, luma: 1 } },
    ],
  },
  {
    q: "Choose a power. The catch is unspecified.",
    options: [
      { label: "Control time", scores: { nova: 2, onyx: 1 } },
      { label: "Read minds", scores: { luma: 2, kaito: 1 } },
      { label: "Super strength", scores: { tofu: 2, pip: 1 } },
      { label: "Perfect invisibility", scores: { onyx: 2, sable: 1 } },
    ],
  },
  {
    q: "Your fatal flaw?",
    options: [
      { label: "Too trusting", scores: { mira: 2, tofu: 1 } },
      { label: "Too proud", scores: { kaito: 2, sable: 1 } },
      { label: "Too curious", scores: { pip: 2, nova: 1 } },
      { label: "Too kind", scores: { luma: 2, tofu: 1 } },
    ],
  },
  {
    q: "How does your story end?",
    options: [
      { label: "Riding into a sunset, dramatically", scores: { nova: 2, mira: 1 } },
      { label: "Vanish mysteriously. No body, no explanation.", scores: { onyx: 2, kaito: 1 } },
      { label: "Open a small bakery with the survivors", scores: { tofu: 2, pip: 1 } },
      { label: "Take the throne and redecorate", scores: { sable: 2, luma: 1 } },
    ],
  },
];

type Result = ReturnType<typeof compute>;

function compute(answers: number[]) {
  const seed = answers.join("-") + "|character";
  const { winner, scores, total } = tally(questions, answers, seed);
  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  return {
    id: winner,
    meta: characters[winner],
    bars: sorted.slice(0, 3).map(([id, value]) => ({
      label: characters[id as CharId].role.replace("The ", ""),
      value: pct(value, total),
    })),
    match: 84 + ((scores[winner] ?? 0) % 15),
  };
}

export default function Character() {
  const params = useMountParams(["p"]);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<Result | null>(null);
  const { phase, reveal, reset } = useFlow(params ? "result" : "form");

  useEffect(() => {
    if (!params?.p) return;
    const parsed = params.p.split("-").map(Number);
    if (parsed.length === questions.length && parsed.every((n) => n >= 0 && n < 4)) {
      setAnswers(parsed);
      setResult(compute(parsed));
    }
  }, [params]);

  useEffect(() => {
    if (phase === "result" && result) setParams({ p: answers.join("-") });
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (index: number) => {
    const next = [...answers, index];
    setAnswers(next);
    if (next.length === questions.length) {
      reveal(() => {
        setResult(compute(next));
        celebrate(["#34d399", "#22d3ee", "#f0abfc", "#fde68a"]);
      }, 1350);
    }
  };

  const restart = () => {
    clearParams();
    reset();
    setAnswers([]);
    setResult(null);
  };

  if (phase === "loading") {
    return <Scanning accent={accent} lines={["Casting you…", "Checking chemistry with the ensemble…", "Rendering your portrait…", "Adding one tragic flaw…"]} />;
  }

  if (phase === "result" && result) {
    const meta = result.meta;
    return (
      <ResultStage
        accent={accent}
        slug="character"
        caption={`I'm ${meta.name}, ${meta.role} ${meta.element === "shadow" ? "🌒" : "✨"} Which character are you? zaho.app`}
        onAgain={restart}
        card={
          <ShareCard accent={accent} emoji="🎭" index={8} slug="character">
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20, textAlign: "center" }}>
              <CardKicker accent={accent}>your character</CardKicker>
              <Avatar palette={meta.palette} variant={meta.variant} size={280} />
              <CardTitle size={60}>{meta.name}</CardTitle>
              <CardSub>{meta.role}</CardSub>
              <div style={{ fontSize: 30, fontStyle: "italic", color: "#f7f2e9cc", maxWidth: 780 }}>“{meta.quote}”</div>
              <CardSticker accent={accent}>{result.match}% match · {meta.element} element</CardSticker>
            </div>
          </ShareCard>
        }
      >
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <div className="rounded-3xl border border-white/8 bg-white/[0.02] p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/35">Lore</p>
            <p className="mt-2 text-[13.5px] leading-relaxed text-cream/65">{meta.bio}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {meta.powers.map((power) => (
                <span key={power} className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-[10.5px] text-emerald-200/70">
                  ✦ {power}
                </span>
              ))}
            </div>
            <p className="mt-3 text-[12px] text-cream/40">
              <span className="text-cream/60">Flaw:</span> {meta.flaw}
            </p>
          </div>
          <div className="rounded-3xl border border-white/8 bg-white/[0.02] p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/35">Your alignment</p>
            <div className="mt-3 space-y-3">
              {result.bars.map((bar) => (
                <StatBar key={bar.label} label={bar.label} value={bar.value} accent={accent} />
              ))}
            </div>
            <p className="mt-4 text-[12px] leading-relaxed text-cream/35">
              Portrait generated on your device. No stock photos, no copyright, no problem.
            </p>
          </div>
        </div>
      </ResultStage>
    );
  }

  const question = questions[Math.min(answers.length, questions.length - 1)];

  return (
    <FormPanel accent={accent}>
      <div className="mb-5 flex items-center justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-cream/40">
          Scene {answers.length + 1} / {questions.length}
        </p>
        <Dots count={questions.length} active={answers.length} accent={accent} />
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={answers.length}
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -18 }}
          transition={{ duration: 0.22 }}
        >
          <h2 className="display text-2xl sm:text-3xl">{question.q}</h2>
          <div className="mt-5 grid gap-2">
            {question.options.map((option, i) => (
              <Btn
                key={option.label}
                variant="soft"
                size="lg"
                onClick={() => choose(i)}
                className="h-auto justify-start rounded-2xl px-4 py-3.5 text-left font-medium"
              >
                <span className="flex w-full items-center gap-3">
                  <span className="grid size-6 shrink-0 place-items-center rounded-md border border-white/10 text-[10px] text-cream/40">
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="text-[13.5px] leading-snug">{option.label}</span>
                </span>
              </Btn>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </FormPanel>
  );
}
