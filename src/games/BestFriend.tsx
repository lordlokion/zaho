import { useEffect, useState } from "react";
import { CardFacts, CardKicker, CardNames, CardStat, CardSticker, CardSub, CardTitle, ShareCard } from "@/components/ShareCard";
import { RelationshipDetailsView } from "@/components/RelationshipDetails";
import { FormPanel, Scanning } from "@/components/forms";
import { ResultStage } from "@/components/ResultStage";
import { Btn, ChoiceField, Field } from "@/components/ui";
import { useCountUp, useFlow, useMountParams } from "@/lib/flow";
import { celebrate } from "@/lib/celebrate";
import { buildRelationshipDetails } from "@/lib/relationship";
import { intBetween, makeRng, pick, pickN, vibeScore } from "@/lib/seed";
import { clearParams, setParams } from "@/lib/url";
import { recallValue, rememberValue } from "@/lib/played";

const accent = "#D81B60";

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

const genders = [
  { value: "girl", label: "girl" },
  { value: "boy", label: "boy" },
  { value: "nonbinary", label: "non-binary" },
  { value: "none", label: "not saying" },
];

function prettyGender(value: string): string {
  return genders.find((g) => g.value === value)?.label ?? "";
}

function validAge(value: string): boolean {
  const n = Number(value);
  return Number.isFinite(n) && n >= 13 && n <= 99;
}

function ageOr(value: string, fallback: string): string {
  return validAge(value) ? value : fallback;
}

type FriendResult = ReturnType<typeof compute>;

function compute(a: string, b: string, met = "", ageA = "", ageB = "", genderA = "", genderB = "") {
  const aAge = ageOr(ageA, "21");
  const bAge = ageOr(ageB, "23");
  const seed = [a, b, met, aAge, bAge, genderA, genderB, "bff"].join("|");
  const rng = makeRng(seed);
  const score = vibeScore(seed, 56, 99);
  const tier = tiers.find((t) => score >= t.min) ?? tiers[tiers.length - 1];
  const youngest = Math.min(Number(aAge), Number(bAge));
  const since = Math.max(1, Math.min(intBetween(rng, 3, 16), youngest - 11));
  const gap = Math.abs(Number(aAge) - Number(bAge));
  return {
    score,
    tier,
    since,
    aAge,
    bAge,
    origin: met.trim() ? `met ${met.trim()}` : pick(rng, originStories),
    contract: pickN(rng, clauses, 3),
    insideJoke: pickN(rng, ["the incident", "the voice note", "that one waiter", "the group chat named after nothing", "the photo you both deny taking"], 1)[0],
    read:
      gap <= 1
        ? "Same age, same brain cell, zero supervision."
        : gap >= 6
          ? "Different eras, same group chat. The lore is richer."
          : genderA === genderB
            ? "Matching energy, matching chaos, matching search history."
            : "A balanced friendship: one of you has the braincell at all times.",
    details: buildRelationshipDetails(seed, "friend", score),
  };
}

export default function BestFriend() {
  const params = useMountParams(["a", "b"], ["m", "aa", "ab", "ga", "gb"]);
  const [a, setA] = useState(() => params?.a ?? recallValue("name"));
  const [b, setB] = useState(() => params?.b ?? recallValue("friend"));
  const [met, setMet] = useState(() => params?.m ?? "");
  const [ageA, setAgeA] = useState(() => params?.aa ?? "");
  const [ageB, setAgeB] = useState(() => params?.ab ?? "");
  const [genderA, setGenderA] = useState(() => params?.ga ?? "");
  const [genderB, setGenderB] = useState(() => params?.gb ?? "");
  const [result, setResult] = useState<FriendResult | null>(() =>
    params ? compute(params.a!, params.b!, params.m, params.aa, params.ab, params.ga, params.gb) : null,
  );
  const { phase, reveal, reset } = useFlow(params ? "result" : "form");
  const shown = useCountUp(result?.score ?? 0);

  useEffect(() => {
    if (phase === "result" && result) {
      const query: Record<string, string> = { a: a.trim(), b: b.trim() };
      if (met.trim()) query.m = met.trim();
      if (validAge(ageA)) query.aa = ageA;
      if (validAge(ageB)) query.ab = ageB;
      if (genderA) query.ga = genderA;
      if (genderB) query.gb = genderB;
      setParams(query);
      rememberValue("name", a);
      rememberValue("friend", b);
    }
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const complete =
    a.trim().length > 0 && b.trim().length > 0 && met.trim().length > 0 && validAge(ageA) && validAge(ageB) && Boolean(genderA) && Boolean(genderB);

  const submit = () => {
    if (!complete) return;
    reveal(() => {
      setResult(compute(a, b, met, ageA, ageB, genderA, genderB));
      celebrate(["#D81B60", "#67e8f9", "#f0abfc", "#fde68a"]);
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
            <CardKicker accent={accent}>friendship level · {result.aAge} &amp; {result.bAge}</CardKicker>
            <CardStat value={result.score} suffix="%" accent={accent} />
            <CardNames left={a} right={b} accent={accent} />
            <CardSub>
              {result.details.traits[0].emoji} {result.details.traits[0].title} +{" "}
              {result.details.traits[1].emoji} {result.details.traits[1].title}
            </CardSub>
            <CardTitle size={58}>{result.tier.title}</CardTitle>
            <CardSticker accent={accent}>{result.tier.tag}</CardSticker>
            <CardFacts
              accent={accent}
              facts={[
                { emoji: "🎨", label: "lucky color", value: result.details.luckyColor.name },
                { emoji: result.details.spiritAnimal.emoji, label: "spirit animal", value: result.details.spiritAnimal.name },
                { emoji: result.details.symbol.emoji, label: "friendship symbol", value: result.details.symbol.name },
              ]}
            />
          </ShareCard>
        }
      >
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <div className="rounded-3xl border border-ink/12 bg-card/60 p-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink/65">The origin story</p>
            <p className="mt-2 text-[13.5px] leading-relaxed text-ink/65">
              You two <span className="text-ink">{result.origin}</span>. That's {result.since} years of shared
              history and one (1) <span style={{ color: accent }}>{result.insideJoke}</span> nobody else understands.
            </p>
            <p className="mt-2 text-[11px] text-ink/65">
              {result.aAge} · {prettyGender(genderA) || "not saying"} + {result.bAge} · {prettyGender(genderB) || "not saying"}
            </p>
            <div className="mt-4 flex items-center gap-2 text-[11px] text-ink/65">
              <span className="tabular-nums text-lg text-ink/80">{shown}%</span> compatible · {result.tier.tag}
            </div>
          </div>
          <div className="rounded-3xl border border-ink/12 bg-card/60 p-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink/65">Friendship contract</p>
            <ul className="mt-2.5 space-y-2">
              {result.contract.map((c) => (
                <li key={c} className="flex gap-2 text-[12.5px] leading-relaxed text-ink/70">
                  <span className="mt-1.5 size-1 shrink-0 rounded-full" style={{ backgroundColor: accent }} />
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <RelationshipDetailsView details={result.details} accent={accent} people={[a, b]} />
        <p className="mt-4 text-center text-[11px] leading-relaxed text-ink/70">
          The read: {result.read} Send the link and let them defend themselves.
        </p>
      </ResultStage>
    );
  }

  return (
    <FormPanel accent={accent} title="Rate the friendship" subtitle="Names, ages, genders, and how you met. The group chat has questions and now so does the algorithm.">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className="space-y-6"
      >
        <Field
          label="How did you meet?"
          value={met}
          onChange={(e) => setMet(e.target.value)}
          placeholder="e.g. in a group project, school, a shared charger crisis"
          maxLength={60}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-ink/12 bg-card/50 p-4">
            <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: accent }}>
              you
            </p>
            <div className="space-y-4">
              <Field label="Your name" value={a} onChange={(e) => setA(e.target.value)} placeholder="e.g. Aditi" maxLength={32} />
              <Field
                label="Age"
                hint="13–99"
                type="number"
                inputMode="numeric"
                min={13}
                max={99}
                value={ageA}
                onChange={(e) => setAgeA(e.target.value)}
                placeholder="e.g. 21"
              />
              <ChoiceField label="Gender" value={genderA} onChange={setGenderA} options={genders} />
            </div>
          </div>
          <div className="rounded-2xl border border-ink/12 bg-card/50 p-4">
            <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: accent }}>
              your friend
            </p>
            <div className="space-y-4">
              <Field label="Their name" value={b} onChange={(e) => setB(e.target.value)} placeholder="e.g. Sana" maxLength={32} />
              <Field
                label="Age"
                hint="13–99"
                type="number"
                inputMode="numeric"
                min={13}
                max={99}
                value={ageB}
                onChange={(e) => setAgeB(e.target.value)}
                placeholder="e.g. 23"
              />
              <ChoiceField label="Gender" value={genderB} onChange={setGenderB} options={genders} />
            </div>
          </div>
        </div>
        <Btn type="submit" variant="accent" accent={accent} size="lg" className="w-full" disabled={!complete} arrow>
          Test the friendship
        </Btn>
        <p className="text-center text-[11px] text-ink/70">Names are mixed locally. Nothing is saved or sent anywhere.</p>
      </form>
    </FormPanel>
  );
}
