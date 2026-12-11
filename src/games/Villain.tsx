import { useEffect, useState } from "react";
import { CardKicker, CardRows, CardSticker, ShareCard } from "@/components/ShareCard";
import { FormPanel, Scanning, SoloForm } from "@/components/forms";
import { ResultStage } from "@/components/ResultStage";
import { Field } from "@/components/ui";
import { useFlow, useMountParams } from "@/lib/flow";
import { celebrate } from "@/lib/celebrate";
import { intBetween, makeRng, pick, titleCase } from "@/lib/seed";
import { clearParams, setParams } from "@/lib/url";
import { recallValue, rememberValue } from "@/lib/played";

const accent = "#ef4444";

const prefixes = ["Shadow", "Crimson", "Null", "Velvet", "Static", "Obsidian", "Neon", "Midnight", "Iron", "Glass", "Void", "Ashen"];
const suffixes = ["King", "Wraith", "Monarch", "Saint", "Harbinger", "Protocol", "Vandal", "Sovereign", "Echo", "Reaper"];
const aliases = [
  "Destroyer of Mondays",
  "The Last Minute",
  "Herald of Group Projects",
  "Eater of Leftovers",
  "The Quiet Quitter",
  "Bringer of 'Quick Calls'",
  "The Unread Message",
  "Lady of the Last Word",
  "The Calendar Cancel",
  "Keeper of the Aux",
];
const origins = [
  "was once a perfectly normal person who received one (1) passive-aggressive email",
  "got left on read in 2019 and never emotionally recovered",
  "was told 'we need to talk' and decided to become the reason",
  "lost a group project vote and chose violence",
  "was denied a second free bread roll at dinner",
  "had their aux cord taken away mid-song",
];
const plans = [
  "make every meeting a 'quick sync'",
  "replace all calendars with vibes",
  "delete the concept of 'reply all'",
  "make Monday optional and Tuesday mandatory",
  "install a mandatory 4pm snack break by force",
  "rename every group chat 'the incident'",
  "steal one fry from every plate on earth",
];
const weaknesses = [
  "genuine compliments",
  "being asked how they're doing",
  "a well-organised calendar",
  "a friend who actually listens",
  "a dog in a tiny sweater",
  "someone remembering their coffee order",
];
const lairs = ["a basement with excellent lighting", "the last table at a café", "an abandoned group chat", "a penthouse with no furniture", "the queue at the airport", "a very dramatic staircase"];

type VillainResult = ReturnType<typeof compute>;

function compute(raw: string) {
  const name = titleCase(raw.trim() || "Someone");
  const rng = makeRng(`${raw.toLowerCase()}|villain`);
  const villain = `${pick(rng, prefixes)} ${pick(rng, suffixes)}`;
  return {
    name,
    villain,
    alias: pick(rng, aliases),
    origin: pick(rng, origins),
    plan: pick(rng, plans),
    weakness: pick(rng, weaknesses),
    lair: pick(rng, lairs),
    threat: intBetween(rng, 74, 100),
    minions: intBetween(rng, 2, 14),
  };
}

export default function Villain() {
  const params = useMountParams(["n"]);
  const [name, setName] = useState(() => params?.n ?? recallValue("name"));
  const [result, setResult] = useState<VillainResult | null>(params ? compute(params.n) : null);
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
      celebrate(["#ef4444", "#f97316", "#111827", "#fca5a5"]);
    }, 1500);
  };

  const restart = () => {
    clearParams();
    reset();
    setResult(null);
  };

  if (phase === "loading") {
    return <Scanning accent={accent} lines={["Choosing a dramatic prefix…", "Locating a suitably lit lair…", "Drafting the monologue…", "Adding a tragic backstory…"]} />;
  }

  if (phase === "result" && result) {
    return (
      <ResultStage
        accent={accent}
        slug="villain"
        caption={`My villain name is ${result.villain} — ${result.alias} 🖤 Origin: ${result.origin}. Make yours on zaho.app`}
        onAgain={restart}
        card={
          <ShareCard
            accent={accent}
            emoji="🖤"
            index={15}
            slug="villain"
            background="radial-gradient(80% 60% at 20% 0%, #ef444455 0%, transparent 55%), radial-gradient(80% 70% at 100% 100%, #7f1d1d55 0%, transparent 60%), linear-gradient(165deg, #140b0e 0%, #0a0709 60%, #050304 100%)"
          >
            <CardKicker accent={accent}>villain identity</CardKicker>
            <div
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: result.villain.length > 18 ? 82 : 100,
                lineHeight: 0.94,
                letterSpacing: "-0.02em",
                color: "#f7f2e9",
              }}
            >
              {result.villain}
            </div>
            <div style={{ fontSize: 32, color: `${accent}dd` }}>{result.alias}</div>
            <CardRows
              rows={[
                { label: "Origin", value: result.origin },
                { label: "Evil plan", value: result.plan },
                { label: "Weakness", value: result.weakness },
              ]}
              accent={accent}
            />
            <CardSticker accent={accent}>{result.threat}% threat · {result.minions} minions</CardSticker>
          </ShareCard>
        }
      >
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <div className="rounded-3xl border border-red-400/15 bg-red-400/[0.04] p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/35">Full origin story</p>
            <p className="mt-2 text-[13.5px] leading-relaxed text-cream/65">
              Once known simply as <span className="text-red-200">{result.name}</span>, they {result.origin}. Now
              operating from {result.lair}, with {result.minions} minions and a plan to {result.plan}.
            </p>
            <p className="mt-3 text-[12px] text-cream/40">
              The hero of this story has not been located. They're probably on their phone.
            </p>
          </div>
          <div className="rounded-3xl border border-red-400/15 bg-red-400/[0.04] p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/35">Opening monologue</p>
            <p className="mt-2 font-serif text-xl leading-snug text-cream/85">
              “You think you know chaos? I invented the 'we need to talk' text.”
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {[`${result.threat}% threat`, `${result.minions} minions`, result.lair].map((tag) => (
                <span key={tag} className="rounded-full border border-red-400/20 bg-red-400/10 px-2.5 py-1 text-[10.5px] text-red-200/70">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </ResultStage>
    );
  }

  return (
    <FormPanel accent={accent} title="Every hero needs a villain" subtitle="Yours starts with a mild inconvenience and escalates beautifully.">
      <SoloForm accent={accent} cta="Find my villain" disabled={!name.trim()} onSubmit={submit}>
        <Field label="Your name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Aryan" maxLength={32} />
      </SoloForm>
    </FormPanel>
  );
}
