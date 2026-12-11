import { useEffect, useState } from "react";
import { ShareCard } from "@/components/ShareCard";
import { AnswerLogic, type LogicReceipt } from "@/components/details";
import { FormPanel, Scanning, SoloForm } from "@/components/forms";
import { ResultStage } from "@/components/ResultStage";
import { ChoiceField, Field } from "@/components/ui";
import { useFlow, useMountParams } from "@/lib/flow";
import { celebrate } from "@/lib/celebrate";
import { hash, intBetween, makeRng, pick, titleCase } from "@/lib/seed";
import { clearParams, setParams } from "@/lib/url";
import { recallValue, rememberValue } from "@/lib/played";

const accent = "#C2410C";

const powers: Array<{ power: string; catch: string }> = [
  { power: "Pause time when you're already late", catch: "Only while nobody is watching. Someone is always watching." },
  { power: "Talk to plants", catch: "They only want to discuss their trauma." },
  { power: "Instantly know the right answer", catch: "Only for questions nobody asked." },
  { power: "Never lose your keys", catch: "You now own four hundred keys." },
  { power: "Disappear when the bill arrives", catch: "Also when someone asks how you are." },
  { power: "Perfect memory for names", catch: "Only celebrity names. Never the person in front of you." },
  { power: "Fly, but only four feet off the ground", catch: "You are legally classified as a drone." },
  { power: "Summon any snack", catch: "It arrives slightly warm and never the one you wanted." },
  { power: "Read minds", catch: "Only during small talk. It's mostly weather." },
  { power: "Super strength", catch: "Exclusively for opening jars." },
  { power: "Never catch a cold", catch: "You sneeze for twenty-four hours once a year instead." },
  { power: "Teleport anywhere", catch: "Only to places where you've left something." },
  { power: "Infinite phone battery", catch: "Your phone still dies. Nobody knows why." },
  { power: "Speak every language", catch: "Only to complain." },
  { power: "Charm anyone in four seconds", catch: "They become extremely attached. Immediately." },
  { power: "Predict the future", catch: "Five seconds ahead, and it's mostly bad news." },
  { power: "Never get stuck in traffic", catch: "You are always the passenger." },
  { power: "Make any food taste better", catch: "Only when someone else is paying." },
];

const sources = [
  { label: "A cosmic accident", origin: "a meteor, a microwave and one very unlucky Tuesday" },
  { label: "A very private inheritance", origin: "a family secret that was supposed to stay in the family" },
  { label: "A lab with questionable ethics", origin: "a clinical trial that definitely had a waiver" },
  { label: "The internet, somehow", origin: "a software update nobody approved and everybody installed" },
];

const uses = [
  { label: "Petty personal wins", firstUse: "winning an argument you were already losing" },
  { label: "Protecting your people", firstUse: "walking a friend home through a very dramatic group chat" },
  { label: "Maximum chaos", firstUse: "moving one object two inches and watching the timeline collapse" },
  { label: "One specific ex", firstUse: "appearing extremely unbothered at a very inconvenient moment" },
];

const weaknesses = [
  "small talk",
  "low battery",
  "being perceived",
  "locked doors",
];

const heroNames = ["Captain Almost", "The Pause", "Mildly Empowered", "The Snack Signal", "Doctor Later", "The Unbothered", "Captain Soon"];
const nemeses = ["a locked door", "low battery", "small talk", "a group project", "their own calendar", "an auto-renewing subscription"];
const notes = [
  "Subject performs best under mild pressure and worst when asked to explain the power out loud.",
  "No signs of villainy. Several signs of wanting to be the main character.",
  "File contains one (1) unredacted crush. Do not distribute.",
  "Subject is technically eligible for hero work. Emotionally, the paperwork is pending.",
  "Power appears stable. Ego appears to be scaling faster than expected.",
  "Recommended supervision: one friend with a calm voice and a car.",
];

const powerQuestions = [
  { q: "Where did the power come from?", options: sources.map((source) => source.label) },
  { q: "What would you use it for?", options: uses.map((use) => use.label) },
  { q: "Pick a weakness.", options: weaknesses.map((weakness) => weakness.charAt(0).toUpperCase() + weakness.slice(1)) },
];

type PowerResult = ReturnType<typeof compute>;

function compute(raw: string, answers: string[] = []) {
  const name = titleCase(raw.trim() || "Someone");
  const seed = [raw.toLowerCase(), answers.join("-"), "power"].join("|");
  const rng = makeRng(seed);
  const source = sources[Number(answers[0])] ?? pick(rng, sources);
  const use = uses[Number(answers[1])] ?? pick(rng, uses);
  const weakness = weaknesses[Number(answers[2])] ?? pick(rng, weaknesses);
  const item = powers[(hash(seed) + Number(answers[0] ?? 0) * 3 + Number(answers[1] ?? 0) * 5 + Number(answers[2] ?? 0) * 7) % powers.length];
  const receipts: LogicReceipt[] = answers.flatMap((answer, index) => {
    const question = powerQuestions[index];
    const option = question?.options[Number(answer)];
    if (!question || !option) return [];
    return [
      {
        question: question.q,
        answer: option,
        points: [{ label: index === 0 ? "origin" : index === 1 ? "field use" : "weakness", value: 1 }],
      },
    ];
  });
  return {
    name,
    ...item,
    rating: intBetween(rng, 41, 88),
    heroName: pick(rng, heroNames),
    firstUse: use.firstUse,
    nemesis: pick(rng, nemeses),
    origin: source.origin,
    originLabel: source.label,
    useLabel: use.label,
    weakness: weakness.charAt(0).toUpperCase() + weakness.slice(1),
    caseId: `ZAHO-${intBetween(rng, 1000, 9999)}`,
    clearance: String(intBetween(rng, 3, 9)),
    note: pick(rng, notes),
    receipts,
  };
}

function DossierCard({ result }: { result: PowerResult }) {
  return (
    <div style={{ width: "100%", color: "#17111f", display: "flex", flexDirection: "column", gap: 14 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 16,
          borderBottom: "2px solid #17111f",
          paddingBottom: 8,
          fontFamily: "var(--font-sans)",
          fontSize: 12,
          letterSpacing: "0.16em",
          textTransform: "uppercase",
        }}
      >
        <span>Department of Very Real Powers</span>
        <span>File {result.caseId}</span>
      </div>

      <div style={{ display: "flex", alignItems: "flex-end", gap: 18 }}>
        <div style={{ fontSize: 92, lineHeight: 0.8 }}>⚡</div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontFamily: "var(--font-sans)", fontSize: 11, letterSpacing: "0.18em", color: "#17111f88" }}>SUBJECT</div>
          <div style={{ fontSize: 42, lineHeight: 0.95, fontWeight: 700 }}>{result.name}</div>
          <div style={{ fontFamily: "var(--font-sans)", fontSize: 12, letterSpacing: "0.1em", marginTop: 5 }}>ALIAS: {result.heroName}</div>
        </div>
        <div
          style={{
            marginLeft: "auto",
            border: `3px solid ${accent}`,
            padding: "8px 12px",
            transform: "rotate(-3deg)",
            textAlign: "center",
            flexShrink: 0,
          }}
        >
          <div style={{ fontFamily: "var(--font-sans)", fontSize: 10, letterSpacing: "0.14em" }}>CLEARANCE</div>
          <div style={{ fontSize: 24, lineHeight: 1 }}>LEVEL {result.clearance}</div>
        </div>
      </div>

      <div style={{ borderTop: "2px solid #17111f", borderBottom: "2px solid #17111f", padding: "10px 0" }}>
        <div style={{ fontFamily: "var(--font-sans)", fontSize: 10, letterSpacing: "0.18em", color: "#17111f88" }}>ABILITY</div>
        <div style={{ fontSize: 36, lineHeight: 1.02, fontWeight: 700, marginTop: 2 }}>{result.power}</div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {[
          ["Origin", result.origin],
          ["The catch", result.catch],
          ["First use", result.firstUse],
          ["Weakness", result.weakness],
        ].map(([label, value]) => (
          <div key={label} style={{ borderTop: "1px solid #17111f30", paddingTop: 6 }}>
            <div style={{ fontFamily: "var(--font-sans)", fontSize: 9, letterSpacing: "0.16em", color: "#17111f88", textTransform: "uppercase" }}>
              {label}
            </div>
            <div style={{ fontSize: 16, lineHeight: 1.35, marginTop: 3 }}>{value}</div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: "auto", display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ fontFamily: "var(--font-sans)", fontSize: 10, letterSpacing: "0.14em", whiteSpace: "nowrap" }}>
          HERO RATING {result.rating}/100
        </div>
        <div style={{ flex: 1, height: 9, borderRadius: 99, background: "#17111f18", overflow: "hidden" }}>
          <div style={{ width: `${result.rating}%`, height: "100%", background: accent }} />
        </div>
        <div style={{ border: "2px solid #17111f", padding: "5px 8px", fontFamily: "var(--font-sans)", fontSize: 10, letterSpacing: "0.1em", transform: "rotate(2deg)" }}>
          PROBATIONARY
        </div>
      </div>
      <div style={{ borderTop: "1px solid #17111f30", paddingTop: 7, fontSize: 14, lineHeight: 1.4, color: "#17111f99" }}>
        <span style={{ fontFamily: "var(--font-sans)", fontSize: 9, letterSpacing: "0.16em" }}>FIELD NOTE: </span>
        {result.note}
      </div>
    </div>
  );
}

function DossierPage({ result }: { result: PowerResult }) {
  return (
    <div className="mt-8 overflow-hidden rounded-[28px] border border-ink/15 bg-[#f7efdf] p-5 text-[#17111f] shadow-[8px_8px_0_#17111f10] sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#17111f] pb-3 font-mono text-[10px] uppercase tracking-[0.18em]">
        <span>Department of Very Real Powers</span>
        <span>File {result.caseId}</span>
      </div>
      <div className="mt-4 flex flex-wrap items-end gap-4">
        <span className="text-6xl leading-none">⚡</span>
        <div>
          <p className="font-mono text-[10px] tracking-[0.18em] text-[#17111f88]">SUBJECT</p>
          <h2 className="font-serif text-4xl leading-none">{result.name}</h2>
          <p className="mt-1 text-[11px] tracking-[0.1em] text-[#17111f99]">ALIAS: {result.heroName}</p>
        </div>
        <div className="-rotate-3 border-[3px] px-3 py-1.5 text-center" style={{ borderColor: accent }}>
          <p className="font-mono text-[9px] tracking-[0.14em]">CLEARANCE</p>
          <p className="font-serif text-xl leading-none">LEVEL {result.clearance}</p>
        </div>
      </div>
      <div className="mt-4 border-y-2 border-[#17111f] py-3">
        <p className="font-mono text-[9px] tracking-[0.18em] text-[#17111f88]">ABILITY</p>
        <p className="mt-1 font-serif text-3xl leading-[1.05] sm:text-4xl">{result.power}</p>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {[
          ["Origin", result.origin],
          ["The catch", result.catch],
          ["First use", result.firstUse],
          ["Weakness", result.weakness],
        ].map(([label, value]) => (
          <div key={label} className="border-t border-[#17111f30] pt-2">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#17111f88]">{label}</p>
            <p className="mt-1 text-[12px] leading-[1.55]">{value}</p>
          </div>
        ))}
      </div>
      <div className="mt-5 flex items-center gap-3">
        <span className="font-mono text-[9px] tracking-[0.12em]">HERO RATING {result.rating}/100</span>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#17111f14]">
          <div className="h-full" style={{ width: `${result.rating}%`, backgroundColor: accent }} />
        </div>
        <span className="rotate-2 border-2 border-[#17111f] px-2 py-1 font-mono text-[9px] tracking-[0.1em]">PROBATIONARY</span>
      </div>
      <p className="mt-4 border-t border-[#17111f30] pt-2 text-[11px] leading-[1.6] text-[#17111f99]">
        <span className="font-mono text-[9px] tracking-[0.16em]">FIELD NOTE: </span>
        {result.note}
      </p>
    </div>
  );
}

export default function Superpower() {
  const params = useMountParams(["n"], ["q"]);
  const [name, setName] = useState(() => params?.n ?? recallValue("name"));
  const [answers, setAnswers] = useState<string[]>(() => (params?.q ? params.q.split("-").slice(0, powerQuestions.length) : []));
  const [result, setResult] = useState<PowerResult | null>(() =>
    params ? compute(params.n, params.q ? params.q.split("-") : []) : null,
  );
  const { phase, reveal, reset } = useFlow(params ? "result" : "form");

  useEffect(() => {
    if (phase === "result" && result) {
      const query: Record<string, string> = { n: name.trim() };
      if (answers.some(Boolean)) query.q = answers.join("-");
      setParams(query);
      rememberValue("name", name);
    }
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const complete = Boolean(name.trim()) && powerQuestions.every((_, index) => Boolean(answers[index]));

  const submit = () => {
    if (!complete) return;
    reveal(() => {
      setResult(compute(name, answers));
      celebrate(["#22d3ee", "#67e8f9", "#a78bfa", "#fde68a"]);
    });
  };

  const restart = () => {
    clearParams();
    reset();
    setAnswers([]);
    setResult(null);
  };

  if (phase === "loading") {
    return <Scanning accent={accent} lines={["Scanning for latent powers…", "Checking the fine print…", "Measuring side effects…", "Assigning a mildly disappointing rating…"]} />;
  }

  if (phase === "result" && result) {
    return (
      <ResultStage
        accent={accent}
        slug="superpower"
        caption={`My superpower: ${result.power.toLowerCase()} ⚡ Side effect: ${result.catch.toLowerCase()} What's yours? zaho.app`}
        onAgain={restart}
        card={
          <ShareCard accent={accent} emoji="🦸" index={13} slug="superpower">
            <DossierCard result={result} />
          </ShareCard>
        }
      >
        <DossierPage result={result} />
        <AnswerLogic
          receipts={result.receipts}
          accent={accent}
          title="why this power"
          note="Origin, intended use and weakness shaped the file. The catch was non-negotiable."
        />
      </ResultStage>
    );
  }

  return (
    <FormPanel accent={accent} title="What's your power?" subtitle="A name, three classified decisions, and one ability with a catch. The paperwork needs detail.">
      <SoloForm accent={accent} cta="Discover my power" disabled={!complete} onSubmit={submit}>
        <Field label="Your name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Aryan" maxLength={32} />
        {powerQuestions.map((question, index) => (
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
              label: option,
            }))}
          />
        ))}
      </SoloForm>
    </FormPanel>
  );
}
