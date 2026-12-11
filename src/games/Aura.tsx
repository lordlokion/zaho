import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { CardKicker, CardSticker, CardTitle, ShareCard } from "@/components/ShareCard";
import { FormPanel, Scanning, SoloForm } from "@/components/forms";
import { ResultStage } from "@/components/ResultStage";
import { Field } from "@/components/ui";
import { useFlow, useMountParams } from "@/lib/flow";
import { celebrate } from "@/lib/celebrate";
import { ageFromBirthday, hash, makeRng, pick } from "@/lib/seed";
import { clearParams, setParams } from "@/lib/url";
import { recallValue, rememberValue } from "@/lib/played";

const accent = "#c084fc";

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

type AuraResult = ReturnType<typeof compute>;

function compute(name: string, birthday: string) {
  const seed = `${name.toLowerCase()}|${birthday}|aura`;
  const rng = makeRng(seed);
  const aura = auras[hash(seed) % auras.length];
  const age = birthday ? ageFromBirthday(birthday) : 0;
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
  };
}

function pick2(rng: () => number): number {
  return Math.floor(rng() * 9) - 4;
}

export default function Aura() {
  const params = useMountParams(["n", "d"]);
  const [name, setName] = useState(() => params?.n ?? recallValue("name"));
  const [birthday, setBirthday] = useState(() => params?.d ?? "");
  const [result, setResult] = useState<AuraResult | null>(params ? compute(params.n, params.d) : null);
  const { phase, reveal, reset } = useFlow(params ? "result" : "form");

  useEffect(() => {
    if (phase === "result" && result) {
      setParams({ n: name.trim(), d: birthday });
      rememberValue("name", name);
    }
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = () => {
    reveal(() => {
      setResult(compute(name, birthday));
      celebrate(["#e879f9", "#c084fc", "#f0abfc", "#67e8f9"]);
    }, 1500);
  };

  const restart = () => {
    clearParams();
    reset();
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
          <ShareCard accent={result.to} emoji="🪻" index={7} slug="aura">
            <CardKicker accent={result.to}>aura reading</CardKicker>
            <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
              <div
                style={{
                  width: 300,
                  height: 300,
                  borderRadius: "50%",
                  flexShrink: 0,
                  background: `radial-gradient(circle at 32% 28%, #ffffffcc 0%, ${result.from} 34%, ${result.to} 68%, #0a0810 100%)`,
                  boxShadow: `0 0 120px -10px ${result.to}, inset 0 0 60px -20px #000`,
                  border: "1px solid #ffffff33",
                }}
              />
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <CardTitle size={76}>{result.color} Aura</CardTitle>
                <div style={{ fontSize: 32, color: "#f7f2e9aa" }}>{result.meaning}</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 6 }}>
                  {result.traits.map((trait) => (
                    <span
                      key={trait}
                      style={{
                        fontSize: 20,
                        padding: "8px 14px",
                        borderRadius: 999,
                        border: `1px solid ${result.to}44`,
                        color: "#f7f2e9bb",
                      }}
                    >
                      {trait}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <CardSticker accent={result.to}>aura age: {result.auraAge}</CardSticker>
            <div style={{ fontSize: 26, lineHeight: 1.4, color: "#f7f2e9aa" }}>{result.note}</div>
          </ShareCard>
        }
      >
        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          <div className="rounded-3xl border border-white/12 bg-white/[0.04] p-6 sm:col-span-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/55">Aura age</p>
            <p className="display mt-2 text-4xl" style={{ color: result.to }}>
              {result.auraAge}
            </p>
            <p className="mt-1 text-[11.5px] text-cream/60">{birthday ? `Your actual age is a rumour.` : "Add a birthday for a scarily specific number."}</p>
            <div className="mt-4 flex items-center gap-2">
              <span className="h-2 flex-1 rounded-full" style={{ background: `linear-gradient(90deg, ${result.from}, ${result.to})` }} />
              <span className="text-[10px] uppercase tracking-[0.16em] text-cream/60">aura</span>
            </div>
          </div>
          <div className="rounded-3xl border border-white/12 bg-white/[0.04] p-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/55">Charges you</p>
            <p className="mt-2 text-[13px] leading-relaxed text-cream/65">{result.charge}</p>
          </div>
          <div className="rounded-3xl border border-white/12 bg-white/[0.04] p-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/55">Drains you</p>
            <p className="mt-2 text-[13px] leading-relaxed text-cream/65">{result.drain}</p>
          </div>
        </div>
        <p className="mt-4 text-center text-[11px] text-cream/60">Your aura color is {result.color.toLowerCase()} because of math. Very serious math.</p>
      </ResultStage>
    );
  }

  return (
    <FormPanel accent={accent} title="What color is your energy?" subtitle="Name and birthday in. A whole personality color out. The science is decorative.">
      <SoloForm accent={accent} cta="Read my aura" disabled={!name.trim()} onSubmit={submit}>
        <Field label="Your name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Aryan" maxLength={32} />
        <Field
          label="Birthday"
          hint="optional, but it changes the reading"
          type="date"
          value={birthday}
          onChange={(e) => setBirthday(e.target.value)}
          max={new Date().toISOString().slice(0, 10)}
        />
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
