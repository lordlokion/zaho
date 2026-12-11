import { useEffect, useState } from "react";
import { CardKicker, CardNames, CardStat, CardSticker, CardTitle, ShareCard } from "@/components/ShareCard";
import { DuoForm, FormPanel, Scanning } from "@/components/forms";
import { ResultStage } from "@/components/ResultStage";
import { useCountUp, useFlow, useMountParams } from "@/lib/flow";
import { celebrate } from "@/lib/celebrate";
import { intBetween, key, makeRng, pick, pickN, vibeScore } from "@/lib/seed";
import { clearParams, setParams } from "@/lib/url";
import { recallValue, rememberValue } from "@/lib/played";

const accent = "#fb7185";

const tiers = [
  { min: 96, title: "Partners in crime", tag: "ride or die" },
  { min: 90, title: "Certified soulmate behaviour", tag: "no notes" },
  { min: 82, title: "Chaos cousins", tag: "a little unwell together" },
  { min: 72, title: "Group-project survivors", tag: "trauma bonded" },
  { min: 62, title: "Text-only friends", tag: "we should meet up soon" },
  { min: 0, title: "Frenemies with history", tag: "it's complicated" },
];

const clauses = [
  "You must always split the last fry. Unevenly is fine.",
  "No screenshotting each other's typing bubbles.",
  "One (1) emergency 2am call per calendar year.",
  "All group-chat secrets expire after 72 hours.",
  "You are legally required to lie about each other's haircuts.",
  "Whoever says 'we need to talk' pays for the coffee.",
  "Birthday posts must include at least one ugly photo.",
  "The aux cord belongs to whoever has the worst taste.",
  "No 'I told you so' within 24 hours of a breakup.",
  "You may roast each other, but only in private.",
];

const originStories = [
  "met in a group project and never recovered",
  "bonded over hating the same person",
  "shared a charger in a crisis",
  "sat next to each other on the first day",
  "became friends because nobody else laughed at the joke",
  "were assigned seats and made it everyone's problem",
  "had one conversation at 2am and never stopped",
];

type FriendResult = ReturnType<typeof compute>;

function compute(a: string, b: string) {
  const seed = key(a, b) + "|bff";
  const rng = makeRng(seed);
  const score = vibeScore(seed, 56, 99);
  const tier = tiers.find((t) => score >= t.min) ?? tiers[tiers.length - 1];
  return {
    score,
    tier,
    since: intBetween(rng, 3, 16),
    origin: pick(rng, originStories),
    contract: pickN(rng, clauses, 3),
    insideJoke: pickN(rng, ["the incident", "the voice note", "that one waiter", "the group chat named after nothing", "the photo you both deny taking"], 1)[0],
  };
}

export default function BestFriend() {
  const params = useMountParams(["a", "b"]);
  const [a, setA] = useState(() => params?.a ?? recallValue("name"));
  const [b, setB] = useState(() => params?.b ?? recallValue("friend"));
  const [result, setResult] = useState<FriendResult | null>(params ? compute(params.a!, params.b!) : null);
  const { phase, reveal, reset } = useFlow(params ? "result" : "form");
  const shown = useCountUp(result?.score ?? 0);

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
      celebrate(["#38bdf8", "#67e8f9", "#f0abfc", "#fde68a"]);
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
          "Reviewing your group chat history…",
          "Counting shared fries…",
          "Checking who replies first…",
          "Auditing the inside jokes…",
        ]}
      />
    );
  }

  if (phase === "result" && result) {
    return (
      <ResultStage
        accent={accent}
        slug="best-friend"
        caption={`${a} + ${b} = ${result.score}% friendship on zaho.app 🫂 Verdict: ${result.tier.title}.`}
        onAgain={restart}
        card={
          <ShareCard accent={accent} emoji="🫂" index={2} slug="best-friend">
            <CardKicker accent={accent}>friendship level</CardKicker>
            <CardStat value={result.score} suffix="%" accent={accent} />
            <CardNames left={a} right={b} accent={accent} />
            <CardTitle size={58}>{result.tier.title}</CardTitle>
            <CardSticker accent={accent}>{result.tier.tag}</CardSticker>
          </ShareCard>
        }
      >
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <div className="rounded-3xl border border-white/12 bg-white/[0.04] p-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/55">The origin story</p>
            <p className="mt-2 text-[13.5px] leading-relaxed text-cream/65">
              You two <span className="text-cream">{result.origin}</span>. That's {result.since} years of shared
              history and one (1) <span style={{ color: accent }}>{result.insideJoke}</span> nobody else understands.
            </p>
            <div className="mt-4 flex items-center gap-2 text-[11px] text-cream/55">
              <span className="tabular-nums text-lg text-cream/80">{shown}%</span> compatible · {result.tier.tag}
            </div>
          </div>
          <div className="rounded-3xl border border-white/12 bg-white/[0.04] p-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/55">Friendship contract</p>
            <ul className="mt-2.5 space-y-2">
              {result.contract.map((c) => (
                <li key={c} className="flex gap-2 text-[12.5px] leading-relaxed text-cream/70">
                  <span className="mt-1.5 size-1 shrink-0 rounded-full" style={{ backgroundColor: accent }} />
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </ResultStage>
    );
  }

  return (
    <FormPanel accent={accent} title="Rate the friendship" subtitle="Two names, one verdict. Best friends are just people who know too much.">
      <DuoForm
        a={a}
        b={b}
        setA={setA}
        setB={setB}
        labelA="Your name"
        labelB="Your friend"
        placeholderA="e.g. Aditi"
        placeholderB="e.g. Sana"
        accent={accent}
        cta="Test the friendship"
        onSubmit={submit}
      />
    </FormPanel>
  );
}
