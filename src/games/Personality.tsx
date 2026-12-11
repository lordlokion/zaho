import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CardKicker, CardSticker, CardSub, CardTitle, ShareCard } from "@/components/ShareCard";
import { AnswerLogic } from "@/components/details";
import { FormPanel, Scanning } from "@/components/forms";
import { ResultStage } from "@/components/ResultStage";
import { Btn, Dots, StatBar } from "@/components/ui";
import { useFlow, useMountParams } from "@/lib/flow";
import { celebrate } from "@/lib/celebrate";
import { makeRng } from "@/lib/seed";
import { pct, tally, type Question } from "@/lib/tally";
import { clearParams, setParams } from "@/lib/url";

const accent = "#6D28D9";

type ArchId = "overthinker" | "sunshine" | "romantic" | "therapist" | "main" | "introvert" | "menace" | "golden";

const archetypes: Record<
  ArchId,
  { title: string; emoji: string; line: string; traits: [string, string, string]; quote: string; redFlag: string; people: string }
> = {
  overthinker: {
    title: "Professional Overthinker",
    emoji: "🧠",
    line: "You've already lived this conversation six times. Twice in the shower.",
    traits: ["analytical", "nocturnal", "three tabs of anxiety"],
    quote: "It's fine. I've already imagined fourteen outcomes.",
    redFlag: "Says 'no pressure' and then applies pressure.",
    people: "You need the friend who replies in four seconds and never explains why.",
  },
  sunshine: {
    title: "Chaotic Sunshine",
    emoji: "☀️",
    line: "Loud, warm, and one bad decision away from a story.",
    traits: ["loud", "warm", "unhinged in a nice way"],
    quote: "Everything is fine and I'm the reason.",
    redFlag: "Will suggest a road trip at 1am.",
    people: "Keep one calm friend nearby. For legal reasons.",
  },
  romantic: {
    title: "Soft Launch Romantic",
    emoji: "🫧",
    line: "You've planned the meet-cute. You just haven't met them yet.",
    traits: ["hopeless", "observant", "playlist curator"],
    quote: "I'm not obsessed, I just remember everything they said.",
    redFlag: "Will romanticise a two-minute conversation for months.",
    people: "You need someone who texts first and means it.",
  },
  therapist: {
    title: "Group Chat Therapist",
    emoji: "🫂",
    line: "Everyone's emotional support human. Nobody asks how you are.",
    traits: ["empathetic", "reliable", "secretly exhausted"],
    quote: "Have you tried talking to them about it?",
    redFlag: "Says 'I'm fine' with a full paragraph of context.",
    people: "Find the friend who asks you first for once.",
  },
  main: {
    title: "Main Character Energy",
    emoji: "💅",
    line: "The plot follows you. Everyone else is a recurring guest star.",
    traits: ["confident", "dramatic", "excellent posture"],
    quote: "If I'm not in the story, why is the story happening?",
    redFlag: "Will turn a grocery run into a montage.",
    people: "You need an audience. Ideally a loyal one.",
  },
  introvert: {
    title: "Low Battery Introvert",
    emoji: "🔋",
    line: "You love your friends. From a comfortable distance. Quietly.",
    traits: ["observant", "selective", "fully charged at home"],
    quote: "I'm not ignoring you, I'm recharging.",
    redFlag: "Cancels plans and then feels guilty for a week.",
    people: "One friend who accepts 'not today' without a follow-up.",
  },
  menace: {
    title: "Certified Menace",
    emoji: "😈",
    line: "You don't start drama. You just happen to be present when it starts.",
    traits: ["quick", "sharp", "suspiciously well-informed"],
    quote: "I'm not saying anything. I'm just saying.",
    redFlag: "Knows exactly which button to press.",
    people: "You need a friend who can match the energy and hide the evidence.",
  },
  golden: {
    title: "Golden Retriever Friend",
    emoji: "🐕",
    line: "Zero ulterior motives. One hundred percent enthusiasm.",
    traits: ["loyal", "excitable", "terrible at secrets"],
    quote: "I'm just happy to be here!",
    redFlag: "Will tell everyone the surprise.",
    people: "A slightly grumpy friend who secretly adores you.",
  },
};

const questions: Question<ArchId>[] = [
  {
    q: "It's 11pm. Your phone is at 4%.",
    hint: "Be honest. We already know.",
    options: [
      { label: "Plug it in and go to sleep like an adult", scores: { therapist: 2, introvert: 1 } },
      { label: "Doomscroll until it dies on my face", scores: { overthinker: 2, introvert: 1 } },
      { label: "Send the risky text", scores: { main: 2, menace: 1 } },
      { label: "Call my friend to debrief absolutely nothing", scores: { golden: 2, sunshine: 1 } },
    ],
  },
  {
    q: "Your group chat role?",
    options: [
      { label: "The planner with a spreadsheet", scores: { therapist: 2, overthinker: 1 } },
      { label: "The one who starts the drama", scores: { menace: 2, main: 1 } },
      { label: "The meme supplier", scores: { sunshine: 2, golden: 1 } },
      { label: "Reads everything. Replies to nothing.", scores: { introvert: 2, romantic: 1 } },
    ],
  },
  {
    q: "First date plan?",
    options: [
      { label: "Somewhere quiet where we can actually talk", scores: { romantic: 2, therapist: 1 } },
      { label: "Something competitive. I need to win.", scores: { menace: 2, main: 1 } },
      { label: "A walk with no plan, see where it goes", scores: { sunshine: 2, golden: 1 } },
      { label: "I'd rather text for three more weeks", scores: { overthinker: 2, introvert: 1 } },
    ],
  },
  {
    q: "Someone cancels last minute.",
    options: [
      { label: "No worries, I needed a night off", scores: { introvert: 2, therapist: 1 } },
      { label: "Cool. Cool. Cool. *overthinks for six hours*", scores: { overthinker: 2, romantic: 1 } },
      { label: "I'm going out anyway, who's coming?", scores: { sunshine: 2, main: 1 } },
      { label: "I already knew. I know everything.", scores: { menace: 2, overthinker: 1 } },
    ],
  },
  {
    q: "Your notes app is mostly…",
    options: [
      { label: "Lists and one unfinished business idea", scores: { therapist: 2, main: 1 } },
      { label: "Unsent messages to people I've never met", scores: { romantic: 2, overthinker: 1 } },
      { label: "A 47-slide plan for world domination", scores: { main: 2, menace: 1 } },
      { label: "Screenshots I will never look at again", scores: { golden: 2, introvert: 1 } },
    ],
  },
  {
    q: "Your camera roll is mostly…",
    options: [
      { label: "Screenshots of conversations I overanalyse later", scores: { overthinker: 2, therapist: 1 } },
      { label: "Memes I will absolutely never send", scores: { sunshine: 2, golden: 1 } },
      { label: "Sky, coffee, and one selfie that ate", scores: { main: 2, romantic: 1 } },
      { label: "Photos of people I love being happy", scores: { golden: 2, therapist: 1 } },
    ],
  },
  {
    q: "How do you apologise?",
    options: [
      { label: "A long paragraph with timestamps and footnotes", scores: { overthinker: 2, therapist: 1 } },
      { label: "A meme, a snack, and zero direct eye contact", scores: { sunshine: 2, golden: 1 } },
      { label: "I arrive with a plan and skip the apology", scores: { main: 2, menace: 1 } },
      { label: "I disappear for two days and hope it blows over", scores: { introvert: 2, romantic: 1 } },
    ],
  },
  {
    q: "Your ideal Saturday has…",
    options: [
      { label: "A plan, a playlist and one outfit change", scores: { main: 2, romantic: 1 } },
      { label: "No plans and my phone on silent", scores: { introvert: 2, overthinker: 1 } },
      { label: "Six people, one kitchen, too much food", scores: { golden: 2, sunshine: 1 } },
      { label: "A mystery, a group chat and mild chaos", scores: { menace: 2, sunshine: 1 } },
    ],
  },
];

type Result = ReturnType<typeof compute>;

function compute(answers: number[]) {
  const seed = answers.join("-") + "|type";
  const { winner, scores, total } = tally(questions, answers, seed);
  const rng = makeRng(seed);
  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const runnerUp = archetypes[(sorted[1]?.[0] ?? "sunshine") as ArchId];
  const pctValue = 62 + Math.round(rng() * 33);
  const receipts = questions.flatMap((question, index) => {
    const option = question.options[answers[index]];
    if (!option) return [];
    return [
      {
        question: question.q,
        answer: option.label,
        points: Object.entries(option.scores)
          .sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))
          .map(([id, value]) => ({ label: archetypes[id as ArchId].title, value: value ?? 0 })),
      },
    ];
  });
  return {
    id: winner,
    meta: archetypes[winner],
    runnerUp,
    pct: pctValue,
    bars: sorted.slice(0, 3).map(([id, value]) => ({
      label: archetypes[id as ArchId].title.split(" ").slice(-1)[0],
      value: pct(value, total),
    })),
    receipts,
  };
}

export default function Personality() {
  const params = useMountParams(["p"]);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<Result | null>(null);
  const { phase, reveal, reset } = useFlow(params ? "result" : "form");

  useEffect(() => {
    if (!params?.p) return;
    const parsed = params.p.split("-").map(Number);
    if (parsed.length > 0 && parsed.length <= questions.length && parsed.every((n) => n >= 0 && n < 4)) {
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
        celebrate(["#818cf8", "#c084fc", "#f0abfc", "#67e8f9"]);
      }, 1250);
    }
  };

  const restart = () => {
    clearParams();
    reset();
    setAnswers([]);
    setResult(null);
  };

  if (phase === "loading") {
    return <Scanning accent={accent} lines={["Reading your answers…", "Cross-referencing vibes…", "Consulting the group chat…", "Assigning your label…"]} />;
  }

  if (phase === "result" && result) {
    return (
      <ResultStage
        accent={accent}
        slug="personality-type"
        caption={`I'm a ${result.meta.title} ${result.meta.emoji} — what type are you? zaho.app`}
        onAgain={restart}
        card={
          <ShareCard accent={accent} emoji="🧠" index={6} slug="personality-type">
            <CardKicker accent={accent}>your type, allegedly</CardKicker>
            <div
              style={{
                width: 230,
                height: 230,
                borderRadius: 64,
                display: "grid",
                placeItems: "center",
                fontSize: 120,
                background: `radial-gradient(120% 120% at 20% 0%, ${accent}66, #17111f08 70%)`,
                border: "1px solid #17111f1f",
                boxShadow: `0 30px 80px -30px ${accent}aa`,
              }}
            >
              {result.meta.emoji}
            </div>
            <CardTitle size={64}>{result.meta.title}</CardTitle>
            <CardSub>{result.meta.quote}</CardSub>
            <CardSticker accent={accent}>{result.pct}% certified</CardSticker>
          </ShareCard>
        }
      >
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <div className="rounded-3xl border border-ink/12 bg-ink/[0.04] p-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink/65">The read</p>
            <p className="mt-2 text-[13.5px] leading-relaxed text-ink/65">{result.meta.line}</p>
            <div className="mt-4 space-y-3">
              {result.bars.map((bar) => (
                <StatBar key={bar.label} label={bar.label} value={bar.value} accent={accent} />
              ))}
            </div>
          </div>
          <div className="rounded-3xl border border-ink/12 bg-ink/[0.04] p-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink/65">Also true</p>
            <ul className="mt-2.5 space-y-2 text-[12.5px] leading-relaxed text-ink/70">
              <li className="flex gap-2"><span className="mt-1.5 size-1 shrink-0 rounded-full bg-brand-2" />{result.meta.redFlag}</li>
              <li className="flex gap-2"><span className="mt-1.5 size-1 shrink-0 rounded-full bg-brand-2" />{result.meta.people}</li>
              <li className="flex gap-2"><span className="mt-1.5 size-1 shrink-0 rounded-full bg-brand-2" />You're 1% {result.runnerUp.title.toLowerCase()} on a bad day.</li>
            </ul>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {result.meta.traits.map((trait) => (
                <span key={trait} className="rounded-full border border-ink/12 bg-ink/5 px-2.5 py-1 text-[10.5px] text-ink/65">
                  {trait}
                </span>
              ))}
            </div>
          </div>
        </div>
        <AnswerLogic
          receipts={result.receipts}
          accent={accent}
          note="The result is not a vibe check. It is a weighted tally of every choice, including the ones you almost didn't make."
        />
      </ResultStage>
    );
  }

  const question = questions[Math.min(answers.length, questions.length - 1)];

  return (
    <FormPanel accent={accent}>
      <div className="mb-5 flex items-center justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/70">
          Question {answers.length + 1} / {questions.length}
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
          {question.hint && <p className="mt-2 text-[12px] text-ink/65">{question.hint}</p>}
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
                  <span className="grid size-6 shrink-0 place-items-center rounded-md border border-ink/12 text-[10px] text-ink/70">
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
