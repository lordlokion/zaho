import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { CardKicker, CardSticker, CardTitle, ShareCard } from "@/components/ShareCard";
import { AnswerLogic, type LogicReceipt } from "@/components/details";
import { FormPanel, Scanning, SoloForm } from "@/components/forms";
import { ResultStage } from "@/components/ResultStage";
import { ChoiceField, Field } from "@/components/ui";
import { useFlow, useMountParams } from "@/lib/flow";
import { celebrate } from "@/lib/celebrate";
import { ageFromBirthday, hash, makeRng, pick } from "@/lib/seed";
import { clearParams, setParams } from "@/lib/url";
import { recallValue, rememberValue } from "@/lib/played";

const accent = "#6D28D9";

const auras = [
  { color: "Violet", meaning: "Mysterious Energy", from: "#7c3aed", to: "#e879f9", traits: ["magnetic", "private", "slightly feral"], planet: "the moon" },
  { color: "Rose", meaning: "Soft Chaos", from: "#fb7185", to: "#f0abfc", traits: ["warm", "dramatic", "allergic to silence"], planet: "Venus, obviously" },
  { color: "Electric Blue", meaning: "Chronically Online", from: "#22d3ee", to: "#3b82f6", traits: ["quick", "observant", "one tab away"], planet: "the algorithm" },
  { color: "Emerald", meaning: "Quietly Ambitious", from: "#34d399", to: "#10b981", traits: ["steady", "underestimated", "secretly winning"], planet: "Saturday morning" },
  { color: "Gold", meaning: "Main Character", from: "#fbbf24", to: "#f59e0b", traits: ["loud", "lucky", "excellent posture"], planet: "the spotlight" },
  { color: "Midnight", meaning: "Velvet Rage", from: "#4c1d95", to: "#1e1b4b", traits: ["composed", "petty", "extremely patient"], planet: "the group chat at 2am" },
  { color: "Sunset", meaning: "Golden Retriever Energy", from: "#fb923c", to: "#fde68a", traits: ["loyal", "excitable", "bad at secrets"], planet: "the beach at 6pm" },
  { color: "Mint", meaning: "Unbothered", from: "#a7f3d0", to: "#6ee7b7", traits: ["chill", "clear", "impossible to rush"], planet: "a quiet café" },
  { color: "Lilac", meaning: "Delusional Optimist", from: "#c4b5fd", to: "#e9d5ff", traits: ["dreamy", "hopeful", "manifesting"], planet: "the note app" },
  { color: "Crimson", meaning: "Loud Heart", from: "#ef4444", to: "#fb7185", traits: ["passionate", "honest", "zero poker face"], planet: "a first date" },
];

const charges = [
  "sunlight and an empty calendar",
  "a voice note from the right person",
  "winning an argument in the shower",
  "a new playlist and a long walk",
  "being the first one awake in a quiet house",
  "someone remembering a tiny thing you said",
  "a very specific compliment from a stranger",
];

const drains = [
  "group projects with no leader",
  "small talk before coffee",
  "being asked 'what's wrong' in a soft voice",
  "a full inbox and no plans",
  "people who say 'quick question'",
  "loud rooms with nothing to do",
  "someone reading over your shoulder",
];

type AuraQuestion = {
  q: string;
  options: Array<{ label: string; color: string }>;
};

const auraQuestions: AuraQuestion[] = [
  {
    q: "It's 11pm. Your energy is…",
    options: [
      { label: "Soft playlist, one thought too many", color: "Violet" },
      { label: "Texting the group chat something unhinged", color: "Rose" },
      { label: "Still online, still researching", color: "Electric Blue" },
      { label: "Asleep. Genuinely thriving.", color: "Mint" },
    ],
  },
  {
    q: "Your ideal recharge…",
    options: [
      { label: "A long walk with no destination", color: "Emerald" },
      { label: "Golden hour and a good photo", color: "Gold" },
      { label: "A locked door and a new playlist", color: "Midnight" },
      { label: "A crush, a snack, and a little chaos", color: "Sunset" },
    ],
  },
  {
    q: "In a group, you're the one who…",
    options: [
      { label: "Reads the room before entering", color: "Violet" },
      { label: "Says the thing everyone was thinking", color: "Crimson" },
      { label: "Has a plan and a backup plan", color: "Gold" },
      { label: "Disappears and comes back with snacks", color: "Lilac" },
    ],
  },
];

type AuraResult = ReturnType<typeof compute>;

function compute(name: string, birthday: string, answers: string[] = []) {
  const seed = [name.toLowerCase(), birthday, answers.join("-"), "aura"].join("|");
  const rng = makeRng(seed);
  const votes = new Map<string, number>();
  const seededColor = auras[hash(seed) % auras.length].color;
  votes.set(seededColor, 1);
  answers.forEach((answer, index) => {
    const option = auraQuestions[index]?.options[Number(answer)];
    if (option) votes.set(option.color, (votes.get(option.color) ?? 0) + 2);
  });
  const [winnerColor] = [...votes.entries()].sort(
    (a, b) => b[1] - a[1] || hash(`${seed}|${a[0]}`) - hash(`${seed}|${b[0]}`),
  )[0];
  const aura = auras.find((entry) => entry.color === winnerColor) ?? auras[0];
  const age = birthday ? ageFromBirthday(birthday) : 0;
  const receipts: LogicReceipt[] = answers.flatMap((answer, index) => {
    const question = auraQuestions[index];
    const option = question?.options[Number(answer)];
    if (!question || !option) return [];
    return [
      {
        question: question.q,
        answer: option.label,
        points: [{ label: `${option.color} aura`, value: 2 }],
      },
    ];
  });
  return {
    ...aura,
    id: hash(seed),
    auraAge: Math.max(16, age + (age ? pick2(rng) : 27 + Math.floor(rng() * 9))),
    charge: pick(rng, charges),
    drain: pick(rng, drains),
    note: pick(rng, [
      "You give main-character energy in a room that isn't yours.",
      "People feel calmer within four minutes of talking to you.",
      "You are the plot twist your friend group needed.",
      "Your calm is load-bearing. Protect it.",
      "You've been one good night's sleep from world domination for years.",
    ]),
    palette: [aura.from, aura.to] as [string, string],
    receipts,
  };
}

function pick2(rng: () => number): number {
  return Math.floor(rng() * 9) - 4;
}

export default function Aura() {
  const params = useMountParams(["n"], ["d", "q"]);
  const [name, setName] = useState(() => params?.n ?? recallValue("name"));
  const [birthday, setBirthday] = useState(() => params?.d ?? "");
  const [answers, setAnswers] = useState<string[]>(() => (params?.q ? params.q.split("-").slice(0, auraQuestions.length) : []));
  const [result, setResult] = useState<AuraResult | null>(() =>
    params ? compute(params.n, params.d ?? "", params.q ? params.q.split("-") : []) : null,
  );
  const { phase, reveal, reset } = useFlow(params ? "result" : "form");

  useEffect(() => {
    if (phase === "result" && result) {
      const query: Record<string, string> = { n: name.trim() };
      if (birthday) query.d = birthday;
      if (answers.some(Boolean)) query.q = answers.join("-");
      setParams(query);
      rememberValue("name", name);
    }
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const complete = Boolean(name.trim()) && auraQuestions.every((_, index) => Boolean(answers[index]));

  const submit = () => {
    if (!complete) return;
    reveal(() => {
      setResult(compute(name, birthday, answers));
      celebrate(["#e879f9", "#c084fc", "#f0abfc", "#67e8f9"]);
    }, 1500);
  };

  const restart = () => {
    clearParams();
    reset();
    setAnswers([]);
    setResult(null);
  };

  if (phase === "loading") {
    return <Scanning accent={accent} lines={["Reading the color of your energy…", "Checking the birthday math…", "Separating mood from aura…", "Almost there…"]} />;
  }

  if (phase === "result" && result) {
    return (
      <ResultStage
        accent={accent}
        slug="aura"
        caption={`My aura is ${result.color} ${result.color === "Violet" ? "💜" : "✨"} — ${result.meaning}. What's yours? zaho.app`}
        onAgain={restart}
        card={
          <ShareCard accent={accent} emoji="🪻" index={7} slug="aura">
            <CardKicker accent={accent}>aura reading</CardKicker>
            <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
              <div
                style={{
                  width: 300,
                  height: 300,
                  borderRadius: "50%",
                  flexShrink: 0,
                  background: `radial-gradient(circle at 32% 28%, #ffffff 0%, ${result.from} 34%, ${result.to} 68%, #fffaf0 100%)`,
                  boxShadow: `0 24px 80px -30px ${result.to}, inset 0 0 60px -20px #ffffff`,
                  border: "1px solid #17111f1f",
                }}
              />
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <CardTitle size={76}>{result.color} Aura</CardTitle>
                <div style={{ fontSize: 32, color: "#17111f99" }}>{result.meaning}</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 6 }}>
                  {result.traits.map((trait) => (
                    <span
                      key={trait}
                      style={{
                        fontSize: 20,
                        padding: "8px 14px",
                        borderRadius: 999,
                        border: `1px solid ${result.to}44`,
                        color: "#17111f99",
                      }}
                    >
                      {trait}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <CardSticker accent={accent}>aura age: {result.auraAge}</CardSticker>
            <div style={{ fontSize: 26, lineHeight: 1.4, color: "#17111f99" }}>{result.note}</div>
          </ShareCard>
        }
      >
        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          <div className="rounded-3xl border border-ink/12 bg-ink/[0.04] p-6 sm:col-span-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink/65">Aura age</p>
            <p className="display mt-2 text-4xl" style={{ color: accent }}>
              {result.auraAge}
            </p>
            <p className="mt-1 text-[11.5px] text-ink/70">{birthday ? `Your actual age is a rumour.` : "Add a birthday for a scarily specific number."}</p>
            <div className="mt-4 flex items-center gap-2">
              <span className="h-2 flex-1 rounded-full" style={{ background: `linear-gradient(90deg, ${result.from}, ${result.to})` }} />
              <span className="text-[10px] uppercase tracking-[0.16em] text-ink/70">aura</span>
            </div>
          </div>
          <div className="rounded-3xl border border-ink/12 bg-ink/[0.04] p-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink/65">Charges you</p>
            <p className="mt-2 text-[13px] leading-relaxed text-ink/65">{result.charge}</p>
          </div>
          <div className="rounded-3xl border border-ink/12 bg-ink/[0.04] p-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink/65">Drains you</p>
            <p className="mt-2 text-[13px] leading-relaxed text-ink/65">{result.drain}</p>
          </div>
        </div>
        <p className="mt-4 text-center text-[11px] text-ink/70">Your aura color is {result.color.toLowerCase()} because of math. Very serious math.</p>
        <AnswerLogic
          receipts={result.receipts}
          accent={accent}
          note="Three answers plus your name and birthday. The winning color needed the most votes — and here is exactly how it got them."
        />
      </ResultStage>
    );
  }

  return (
    <FormPanel accent={accent} title="What color is your energy?" subtitle="Name, birthday and three quick reads. The aura needs context before it commits.">
      <SoloForm accent={accent} cta="Read my aura" disabled={!complete} onSubmit={submit}>
        <Field label="Your name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Aryan" maxLength={32} />
        <Field
          label="Birthday"
          hint="optional, but it changes the reading"
          type="date"
          value={birthday}
          onChange={(e) => setBirthday(e.target.value)}
          max={new Date().toISOString().slice(0, 10)}
        />
        {auraQuestions.map((question, index) => (
          <ChoiceField
            key={question.q}
            label={question.q}
            value={answers[index] ?? ""}
            onChange={(value) =>
              setAnswers((previous) => {
                const next = [...previous];
                next[index] = value;
                return next;
              })
            }
            options={question.options.map((option, optionIndex) => ({
              value: String(optionIndex),
              label: option.label,
            }))}
          />
        ))}
      </SoloForm>
      <div className="mt-6 flex justify-center gap-2">
        {auras.slice(0, 6).map((aura, i) => (
          <motion.span
            key={aura.color}
            className="size-6 rounded-full"
            style={{ background: `linear-gradient(140deg, ${aura.from}, ${aura.to})` }}
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.15 }}
          />
        ))}
      </div>
    </FormPanel>
  );
}
