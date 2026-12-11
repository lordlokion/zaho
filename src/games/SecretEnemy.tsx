import { useEffect, useState } from "react";
import { CardFacts, CardKicker, CardNames, CardStat, CardSticker, CardSub, CardTitle, ShareCard } from "@/components/ShareCard";
import { RelationshipDetailsView } from "@/components/RelationshipDetails";
import { DuoForm, FormPanel, Scanning } from "@/components/forms";
import { ResultStage } from "@/components/ResultStage";
import { useCountUp, useFlow, useMountParams } from "@/lib/flow";
import { celebrate } from "@/lib/celebrate";
import { buildRelationshipDetails } from "@/lib/relationship";
import { intBetween, key, makeRng, pick, pickN, vibeScore } from "@/lib/seed";
import { clearParams, setParams } from "@/lib/url";
import { recallValue, rememberValue } from "@/lib/played";

const accent = "#D81B60";

const crimes = [
  "stealing your fries when you look away",
  "replying 'haha' to a whole paragraph",
  "borrowing a charger and never returning it",
  "saying 'we should hang out' and never scheduling it",
  "eating your leftovers and calling it 'a bite'",
  "laughing at your most embarrassing moment",
  "using your Netflix profile and messing up your list",
  "sending screenshots of your texts to the group chat",
  "claiming they 'found' your hoodie",
  "rating your outfit with a single emoji",
];

const evidence = [
  "3 suspiciously well-timed 'hey' texts",
  "a shared food order with a suspicious extra item",
  "one unexplained screenshot in the group chat",
  "a hoodie last seen in their possession",
  "the same playlist, same week",
  "a read receipt from 11:58pm",
  "an inside joke about you that you don't know",
  "a 'no worries' that clearly had worries",
];

const verdicts = [
  { min: 92, title: "Certified frenemy", tag: "trust no one" },
  { min: 82, title: "Friendly fire", tag: "keep your fries close" },
  { min: 72, title: "Food-motivated threat", tag: "watch the leftovers" },
  { min: 60, title: "Situationship of suspicion", tag: "it's giving enemies" },
  { min: 0, title: "Low-key ally, allegedly", tag: "still watching you" },
];

type EnemyResult = ReturnType<typeof compute>;

function compute(a: string, b: string) {
  const seed = key(a, b) + "|enemy";
  const rng = makeRng(seed);
  const threat = vibeScore(seed, 44, 99);
  const verdict = verdicts.find((v) => threat >= v.min) ?? verdicts[verdicts.length - 1];
  return {
    threat,
    ...verdict,
    crime: pick(rng, crimes),
    evidence: pickN(rng, evidence, 3),
    distance: (threat / 22).toFixed(1),
    since: intBetween(rng, 2016, 2025),
    details: buildRelationshipDetails(seed, "enemy", threat),
  };
}

export default function SecretEnemy() {
  const params = useMountParams(["a", "b"]);
  const [a, setA] = useState(() => params?.a ?? recallValue("name"));
  const [b, setB] = useState(() => params?.b ?? recallValue("friend"));
  const [result, setResult] = useState<EnemyResult | null>(params ? compute(params.a, params.b) : null);
  const { phase, reveal, reset } = useFlow(params ? "result" : "form");
  const shown = useCountUp(result?.threat ?? 0);

  useEffect(() => {
    if (phase === "result" && result) {
      setParams({ a: a.trim(), b: b.trim() });
      rememberValue("name", a);
      rememberValue("friend", b);
    }
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = () => {
    reveal(() => {
      setResult(compute(a, b));
      celebrate(["#fb923c", "#f97316", "#facc15", "#fca5a5"]);
    });
  };

  const restart = () => {
    clearParams();
    reset();
    setResult(null);
  };

  if (phase === "loading") {
    return (
      <Scanning
        accent={accent}
        lines={[
          "Reviewing suspicious fry incidents…",
          "Checking who borrowed what…",
          "Reading the group chat sideways…",
          "Calculating distance to your leftovers…",
        ]}
      />
    );
  }

  if (phase === "result" && result) {
    return (
      <ResultStage
        accent={accent}
        slug="secret-enemy"
        caption={`${a} + ${b}: ${result.threat}% chance of stealing each other's food 😭 Threat: ${result.title}.`}
        onAgain={restart}
        card={
          <ShareCard accent={accent} emoji="😭" index={4} slug="secret-enemy">
            <CardKicker accent={accent}>secret enemy report</CardKicker>
            <CardStat value={result.threat} suffix="%" accent={accent} />
            <CardNames left={a} right={b} accent={accent} />
            <CardSub>
              {result.details.traits[0].emoji} {result.details.traits[0].title} +{" "}
              {result.details.traits[1].emoji} {result.details.traits[1].title}
            </CardSub>
            <CardTitle size={46}>{result.crime}.</CardTitle>
            <CardSticker accent={accent}>threat level: {result.title.toLowerCase()}</CardSticker>
            <CardFacts
              accent={accent}
              facts={[
                { emoji: "🎨", label: "escape color", value: result.details.luckyColor.name },
                { emoji: result.details.spiritAnimal.emoji, label: "spirit animal", value: result.details.spiritAnimal.name },
                { emoji: result.details.luckyDay.emoji, label: "watch day", value: result.details.luckyDay.name },
              ]}
            />
          </ShareCard>
        }
      >
        <div className="mt-8 rounded-3xl border border-ink/12 bg-ink/[0.04] p-6">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink/65">case file</p>
            <span className="rounded-full border border-ink/12 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-ink/65">
              since {result.since}
            </span>
          </div>
          <div className="mt-4 grid gap-5 sm:grid-cols-[1fr_1.1fr]">
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-ink/70">Primary offence</p>
              <p className="mt-1.5 text-[15px] font-medium leading-snug text-ink/85">{result.crime}</p>
              <p className="mt-4 text-[10px] uppercase tracking-[0.18em] text-ink/70">Threat level</p>
              <p className="display mt-1 text-4xl" style={{ color: accent }}>{shown}%</p>
              <p className="mt-3 text-[11.5px] text-ink/70">Recommended distance: {result.distance} km</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-ink/70">Evidence log</p>
              <ul className="mt-3 space-y-2">
                {result.evidence.map((item) => (
                  <li key={item} className="flex gap-2.5 text-[13px] leading-[1.6] text-ink/70">
                    <span className="mt-[7px] size-1 shrink-0 rounded-full" style={{ backgroundColor: accent }} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <RelationshipDetailsView details={result.details} accent={accent} people={[a, b]} />
        <p className="mt-4 text-center text-[12px] text-ink/65">
          This is a joke. Probably. Don't send it to the group chat if the group chat is the problem.
        </p>
      </ResultStage>
    );
  }

  return (
    <FormPanel accent={accent} title="Open an enemy investigation" subtitle="Two names. One threat report. The fries know what happened.">
      <DuoForm
        a={a}
        b={b}
        setA={setA}
        setB={setB}
        labelA="Your name"
        labelB="The suspect"
        placeholderA="e.g. Aditi"
        placeholderB="e.g. Rahul"
        accent={accent}
        cta="Run the investigation"
        onSubmit={submit}
      />
    </FormPanel>
  );
}
