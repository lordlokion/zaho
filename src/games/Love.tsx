import { useEffect, useState, type CSSProperties } from "react";
import { CardFacts, CardKicker, CardNames, CardStat, CardSticker, CardSub, CardTitle, ShareCard } from "@/components/ShareCard";
import { RelationshipDetailsView } from "@/components/RelationshipDetails";
import { FormPanel, Scanning } from "@/components/forms";
import { ResultStage } from "@/components/ResultStage";
import { Btn, ChoiceField, Field } from "@/components/ui";
import { useCountUp, useFlow, useMountParams } from "@/lib/flow";
import { celebrate } from "@/lib/celebrate";
import { buildRelationshipDetails } from "@/lib/relationship";
import { intBetween, makeRng, pickN, vibeScore } from "@/lib/seed";
import { clearParams, setParams } from "@/lib/url";
import { recallValue, rememberValue } from "@/lib/played";

const accent = "#D81B60";

const verdicts = [
  { min: 96, title: "Made for each other", line: "It's honestly a little disgusting. Congratulations.", tag: "certified soulmates" },
  { min: 89, title: "Extremely dangerous together", line: "The group chat already ships you. Just admit it.", tag: "everyone saw this coming" },
  { min: 80, title: "Strong chemistry, weak impulse control", line: "You two make decisions like a reality show.", tag: "chaotic good" },
  { min: 70, title: "Situationship with potential", line: "One of you is overthinking this right now. It's you.", tag: "almost, but make it romantic" },
  { min: 58, title: "Great friends. Suspicious timing.", line: "The universe is giving 'wait and see'. Rude, but okay.", tag: "slow burn" },
  { min: 0, title: "The math said no. The vibes said maybe.", line: "Somebody has to be the plot twist. Might as well be you.", tag: "enemies to lovers, maybe" },
];

const receipts = [
  "a shared playlist with zero chill",
  "three inside jokes nobody else gets",
  "one of you texts back in 4 minutes",
  "a pending 'we should hang out' from 2024",
  "matching screen time",
  "the same ex, allegedly",
  "one very suspicious good-morning text",
  "a food order you refuse to split",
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

type LoveResult = ReturnType<typeof compute>;

function compute(a: string, b: string, ageA = "", ageB = "", genderA = "", genderB = "") {
  const aAge = ageOr(ageA, "22");
  const bAge = ageOr(ageB, "24");
  const gap = Math.abs(Number(aAge) - Number(bAge));
  const seed = [a, b, aAge, bAge, genderA, genderB, "love"].join("|");
  const rng = makeRng(seed);
  const base = vibeScore(seed, 47, 99);
  const score = Math.max(34, Math.min(99, base - Math.min(6, Math.floor(gap / 4))));
  const chemistry = Math.min(100, Math.max(35, score + intBetween(rng, -7, 7)));
  const chaos = intBetween(rng, 48, 99);
  const longevity = Math.min(
    100,
    Math.max(28, Math.round((score + chemistry) / 2 + intBetween(rng, -9, 8) + (gap <= 3 ? 3 : gap >= 9 ? -5 : 0))),
  );
  const verdict = verdicts.find((v) => score >= v.min) ?? verdicts[verdicts.length - 1];
  const read =
    genderA && genderB && genderA === genderB
      ? "The algorithm clocked the matching energy immediately."
      : gap >= 8
        ? "The age gap is doing cardio. The vibes are keeping up."
        : genderA === "nonbinary" || genderB === "nonbinary"
          ? "Pronouns respected, chemistry confirmed, chaos pending."
          : "The math is mathing, which is honestly the scary part.";
  return {
    score,
    chemistry,
    chaos,
    longevity,
    ...verdict,
    read,
    aAge,
    bAge,
    receipt: pickN(rng, receipts, 3),
    details: buildRelationshipDetails(seed, "love", score),
  };
}

export default function Love() {
  const params = useMountParams(["a", "b"], ["aa", "ab", "ga", "gb"]);
  const [a, setA] = useState(() => params?.a ?? recallValue("name"));
  const [b, setB] = useState(() => params?.b ?? recallValue("crush"));
  const [ageA, setAgeA] = useState(() => params?.aa ?? "");
  const [ageB, setAgeB] = useState(() => params?.ab ?? "");
  const [genderA, setGenderA] = useState(() => params?.ga ?? "");
  const [genderB, setGenderB] = useState(() => params?.gb ?? "");
  const [result, setResult] = useState<LoveResult | null>(() =>
    params ? compute(params.a!, params.b!, params.aa, params.ab, params.ga, params.gb) : null,
  );
  const { phase, reveal, reset } = useFlow(params ? "result" : "form");
  const shown = useCountUp(result?.score ?? 0);

  useEffect(() => {
    if (phase === "result" && result) {
      const query: Record<string, string> = { a: a.trim(), b: b.trim() };
      if (validAge(ageA)) query.aa = ageA;
      if (validAge(ageB)) query.ab = ageB;
      if (genderA) query.ga = genderA;
      if (genderB) query.gb = genderB;
      setParams(query);
      rememberValue("name", a);
      rememberValue("crush", b);
    }
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const complete =
    a.trim().length > 0 && b.trim().length > 0 && validAge(ageA) && validAge(ageB) && Boolean(genderA) && Boolean(genderB);

  const submit = () => {
    if (!complete) return;
    reveal(() => {
      setResult(compute(a, b, ageA, ageB, genderA, genderB));
      celebrate(["#D81B60", "#f0abfc", "#f9a8d4", "#fde68a"]);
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
          "Cross-checking your birthdays against the moon…",
          "Counting shared red flags…",
          "Measuring eye-contact duration…",
          "Asking one very nosy friend…",
        ]}
      />
    );
  }

  if (phase === "result" && result) {
    return (
      <ResultStage
        accent={accent}
        slug="love"
        caption={`${a} + ${b} = ${result.score}% on zaho.app ❤️ Apparently: ${result.title}.`}
        onAgain={restart}
        card={
          <ShareCard accent={accent} emoji="❤️" index={1} slug="love">
            <CardKicker accent={accent}>love compatibility · {result.aAge} &amp; {result.bAge}</CardKicker>
            <CardStat value={result.score} suffix="%" accent={accent} />
            <CardNames left={a} right={b} accent={accent} />
            <CardSub>
              {result.details.traits[0].emoji} {result.details.traits[0].title} +{" "}
              {result.details.traits[1].emoji} {result.details.traits[1].title}
            </CardSub>
            <CardTitle size={62}>{result.title}</CardTitle>
            <CardSticker accent={accent}>{result.tag}</CardSticker>
            <CardFacts
              accent={accent}
              facts={[
                { emoji: "🎨", label: "lucky color", value: result.details.luckyColor.name },
                { emoji: result.details.spiritAnimal.emoji, label: "spirit animal", value: result.details.spiritAnimal.name },
                { emoji: result.details.luckyDay.emoji, label: "lucky day", value: result.details.luckyDay.name },
              ]}
            />
          </ShareCard>
        }
      >
        <div className="mt-8 rounded-3xl border border-ink/12 bg-card/60 p-6">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink/65">the breakdown</p>
              <h3 className="display mt-1 text-2xl">
                {shown}% <span className="ml-2 text-ink/65">· {result.title}</span>
              </h3>
            </div>
            <span className="text-2xl">📈</span>
          </div>
          <p className="mt-2 text-[11px] text-ink/70">
            {result.aAge} · {prettyGender(genderA) || "not saying"} + {result.bAge} · {prettyGender(genderB) || "not saying"}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {result.details.traits.map((trait) => (
              <span
                key={trait.title}
                className="inline-flex items-center gap-1.5 rounded-full border border-ink/12 bg-ink/[0.04] px-3 py-1.5 text-[11px] text-ink/75"
              >
                <span aria-hidden>{trait.emoji}</span> {trait.title}
              </span>
            ))}
          </div>
          <div className="mt-5 rounded-2xl border border-ink/12 bg-brand-3/40 px-4 py-3 text-[12.5px] leading-relaxed text-ink/75">
            <span className="font-semibold text-ink">the read:</span> {result.read}
          </div>
          <div className="mt-5 border-t border-ink/12 pt-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink/65">your shared evidence</p>
            <ul className="mt-2.5 space-y-1.5">
              {result.receipt.map((item) => (
                <li key={item} className="flex items-start gap-2 text-[12.5px] text-ink/70">
                  <span className="mt-1.5 size-1 shrink-0 rounded-full" style={{ backgroundColor: accent }} />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <RelationshipDetailsView details={result.details} accent={accent} people={[a, b]} />
        <p className="mt-4 text-center text-[11px] leading-relaxed text-ink/70">
          Send this link to {b.trim() || "them"} and watch the read receipt do its thing.
        </p>
      </ResultStage>
    );
  }

  return (
    <FormPanel accent={accent} title="Two names. One extremely official score." subtitle="Ages and genders are in the mix now. The algorithm has never been nosier.">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className="space-y-6"
      >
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
                placeholder="e.g. 22"
              />
              <ChoiceField label="Gender" value={genderA} onChange={setGenderA} options={genders} />
            </div>
          </div>
          <div className="rounded-2xl border border-ink/12 bg-card/50 p-4">
            <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: accent }}>
              them
            </p>
            <div className="space-y-4">
              <Field label="Their name" value={b} onChange={(e) => setB(e.target.value)} placeholder="e.g. Rahul" maxLength={32} />
              <Field
                label="Age"
                hint="13–99"
                type="number"
                inputMode="numeric"
                min={13}
                max={99}
                value={ageB}
                onChange={(e) => setAgeB(e.target.value)}
                placeholder="e.g. 24"
              />
              <ChoiceField label="Gender" value={genderB} onChange={setGenderB} options={genders} />
            </div>
          </div>
        </div>
        <Btn type="submit" variant="accent" accent={accent} size="lg" className="w-full" disabled={!complete} arrow>
          Calculate our love
        </Btn>
        <p className="text-center text-[11px] text-ink/70">Names are mixed locally. Nothing is saved or sent anywhere.</p>
      </form>
      <div className="mt-6 flex items-center justify-center gap-3 opacity-70" style={{ "--a": accent } as CSSProperties}>
        {["❤️", "💌", "💅", "🫶"].map((e, i) => (
          <span key={e} className="animate-float text-lg" style={{ animationDelay: `${i * -1.4}s` }}>
            {e}
          </span>
        ))}
      </div>
    </FormPanel>
  );
}
