import { useEffect, useState } from "react";
import { CardKicker, CardSticker, CardTitle, ShareCard } from "@/components/ShareCard";
import { FormPanel, Scanning, SoloForm } from "@/components/forms";
import { ResultStage } from "@/components/ResultStage";
import { Field } from "@/components/ui";
import { useFlow, useMountParams } from "@/lib/flow";
import { celebrate } from "@/lib/celebrate";
import { intBetween, makeRng, pick, titleCase } from "@/lib/seed";
import { clearParams, setParams } from "@/lib/url";
import { recallValue, rememberValue } from "@/lib/played";

const accent = "#fbbf24";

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

const heroNames = ["Captain Almost", "The Pause", "Mildly Empowered", "The Snack Signal", "Doctor Later", "The Unbothered", "Captain Soon"];
const firstUses = [
  "pausing time to finish a sentence you'd already started",
  "saving a single fry from a group dinner",
  "avoiding one (1) awkward conversation",
  "getting out of a meeting that could have been an email",
  "winning an argument in your own head",
  "arriving exactly on time, by accident",
];

type PowerResult = ReturnType<typeof compute>;

function compute(raw: string) {
  const name = titleCase(raw.trim() || "Someone");
  const rng = makeRng(`${raw.toLowerCase()}|power`);
  const item = pick(rng, powers);
  return {
    name,
    ...item,
    rating: intBetween(rng, 41, 88),
    heroName: pick(rng, heroNames),
    firstUse: pick(rng, firstUses),
    nemesis: pick(rng, ["a locked door", "low battery", "small talk", "a group project", "their own calendar", "an auto-renewing subscription"]),
  };
}

export default function Superpower() {
  const params = useMountParams(["n"]);
  const [name, setName] = useState(() => params?.n ?? recallValue("name"));
  const [result, setResult] = useState<PowerResult | null>(params ? compute(params.n) : null);
  const { phase, reveal, reset } = useFlow(params ? "result" : "form");

  useEffect(() => {
    if (phase === "result" && result) {
      setParams({ n: name.trim() });
      rememberValue("name", name);
    }
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = () => {
    reveal(() => {
      setResult(compute(name));
      celebrate(["#22d3ee", "#67e8f9", "#a78bfa", "#fde68a"]);
    });
  };

  const restart = () => {
    clearParams();
    reset();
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
            <CardKicker accent={accent}>official superpower</CardKicker>
            <div style={{ fontSize: 68, lineHeight: 0.9 }}>⚡</div>
            <CardTitle size={62}>{result.power}</CardTitle>
            <div style={{ width: 100, height: 2, background: `${accent}66` }} />
            <div>
              <div style={{ fontSize: 19, letterSpacing: "0.22em", color: `${accent}bb`, marginBottom: 10 }}>THE CATCH</div>
              <div style={{ fontSize: 30, lineHeight: 1.4, color: "#f7f2e9cc" }}>{result.catch}</div>
            </div>
            <CardSticker accent={accent}>{result.rating}/100 hero rating</CardSticker>
          </ShareCard>
        }
      >
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <div className="rounded-3xl border border-white/12 bg-white/[0.04] p-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/55">Hero file</p>
            <dl className="mt-3 space-y-2.5 text-[12.5px]">
              <div className="flex justify-between gap-4 border-b border-white/12 pb-2">
                <dt className="text-cream/55">Name</dt>
                <dd style={{ color: accent }}>{result.heroName}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-white/12 pb-2">
                <dt className="text-cream/55">First use</dt>
                <dd className="max-w-[60%] text-right text-cream/65">{result.firstUse}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-cream/55">Nemesis</dt>
                <dd className="text-cream/65">{result.nemesis}</dd>
              </div>
            </dl>
          </div>
          <div className="rounded-3xl border border-white/12 bg-white/[0.04] p-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/55">Reality check</p>
            <p className="mt-2 text-[13.5px] leading-relaxed text-cream/65">
              A {result.rating}/100 rating feels harsh, but the side effect is doing a lot of heavy lifting. You're
              still the most useful person in a minor emergency.
            </p>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full"
                style={{ width: `${result.rating}%`, background: `linear-gradient(90deg, ${accent}80, ${accent})` }}
              />
            </div>
            <p className="mt-3 text-[11px] text-cream/60">Origin story: you were just trying to get through a Tuesday.</p>
          </div>
        </div>
      </ResultStage>
    );
  }

  return (
    <FormPanel accent={accent} title="What's your power?" subtitle="Every ability comes with a catch. Yours is mostly the catch.">
      <SoloForm accent={accent} cta="Discover my power" disabled={!name.trim()} onSubmit={submit}>
        <Field label="Your name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Aryan" maxLength={32} />
      </SoloForm>
    </FormPanel>
  );
}
