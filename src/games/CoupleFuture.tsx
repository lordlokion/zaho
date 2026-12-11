import { useEffect, useState } from "react";
import { CardFacts, CardKicker, CardNames, CardRows, CardSticker, CardSub, CardTitle, ShareCard } from "@/components/ShareCard";
import { RelationshipDetailsView } from "@/components/RelationshipDetails";
import { FormPanel, Scanning } from "@/components/forms";
import { ResultStage } from "@/components/ResultStage";
import { Btn, ChoiceField, Field } from "@/components/ui";
import { useFlow, useMountParams } from "@/lib/flow";
import { celebrate } from "@/lib/celebrate";
import { buildRelationshipDetails } from "@/lib/relationship";
import { intBetween, makeRng, pickN, vibeScore } from "@/lib/seed";
import { clearParams, setParams } from "@/lib/url";
import { recallValue, rememberValue } from "@/lib/played";

const accent = "#D81B60";

const events = [
  "move in together and fight about a sofa",
  "adopt a cat you both claim not to want",
  "get matching tattoos (one of you regrets it)",
  "open a joint account for a trip you never take",
  "become the couple who says 'we should host more'",
  "have a three-hour argument about the dishwasher",
  "start a small business by accident",
  "become regulars at a place that knows your order",
  "get a second cat. It was not discussed.",
  "lose the itinerary four hours into a trip",
  "argue about what 'medium spice' means forever",
  "renew your vows in a city neither of you can spell",
  "run a half marathon together, badly",
  "start a podcast that lasts exactly three episodes",
  "become the designated couple at every wedding",
  "finally agree on a pizza topping",
];

const firstOptions = [
  { value: "you", label: "you" },
  { value: "them", label: "them" },
  { value: "both", label: "both, tragic" },
  { value: "groupchat", label: "group chat" },
];

function validAge(value: string): boolean {
  const n = Number(value);
  return Number.isFinite(n) && n >= 13 && n <= 99;
}

type FutureResult = ReturnType<typeof compute>;

function compute(a: string, b: string, met = "", ageA = "", ageB = "", first = "") {
  const aAge = validAge(ageA) ? ageA : "24";
  const bAge = validAge(ageB) ? ageB : "25";
  const seed = [a, b, met, aAge, bAge, first, "future"].join("|");
  const rng = makeRng(seed);
  const score = vibeScore(`${seed}|score`, 58, 98);
  const start = 2027 + intBetween(rng, 0, 2);
  const picked = pickN(rng, events, 4);
  let year = start;
  const timeline = picked.map((event, i) => {
    year += i === 0 ? 0 : intBetween(rng, 0, 2);
    return { year: String(year), event };
  });
  const marriageYear = String(start + 2 + intBetween(rng, 0, 2));
  const fightYear = String(Number(marriageYear) + 1);
  const firstLine =
    first === "you"
      ? `${a} said it first, at 2:14am, over text`
      : first === "them"
        ? `${b} said it first, then pretended it was a typo`
        : first === "both"
          ? "you both said it at the same time. Devastating."
          : "the group chat said it first. You two just confirmed it.";
  return {
    timeline,
    marriageYear,
    fightYear,
    headline: `Married in ${marriageYear}, fighting over pizza in ${fightYear}.`,
    petName: pickN(rng, ["Momo", "Crumbs", "Nimbu", "Sir Biscuit", "Tofu", "Bean"], 1)[0],
    firstLine,
    met: met.trim() || "somewhere mildly unhinged",
    aAge,
    bAge,
    score,
    details: buildRelationshipDetails(seed, "future", score),
  };
}

export default function CoupleFuture() {
  const params = useMountParams(["a", "b"], ["m", "aa", "ab", "f"]);
  const [a, setA] = useState(() => params?.a ?? recallValue("name"));
  const [b, setB] = useState(() => params?.b ?? recallValue("crush"));
  const [met, setMet] = useState(() => params?.m ?? "");
  const [ageA, setAgeA] = useState(() => params?.aa ?? "");
  const [ageB, setAgeB] = useState(() => params?.ab ?? "");
  const [first, setFirst] = useState(() => params?.f ?? "");
  const [result, setResult] = useState<FutureResult | null>(() =>
    params ? compute(params.a, params.b, params.m, params.aa, params.ab, params.f) : null,
  );
  const { phase, reveal, reset } = useFlow(params ? "result" : "form");

  useEffect(() => {
    if (phase === "result" && result) {
      const query: Record<string, string> = { a: a.trim(), b: b.trim() };
      if (met.trim()) query.m = met.trim();
      if (validAge(ageA)) query.aa = ageA;
      if (validAge(ageB)) query.ab = ageB;
      if (first) query.f = first;
      setParams(query);
      rememberValue("name", a);
      rememberValue("crush", b);
    }
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const complete =
    a.trim().length > 0 && b.trim().length > 0 && met.trim().length > 0 && validAge(ageA) && validAge(ageB) && Boolean(first);

  const submit = () => {
    if (!complete) return;
    reveal(() => {
      setResult(compute(a, b, met, ageA, ageB, first));
      celebrate(["#a78bfa", "#D81B60", "#f0abfc", "#fbcfe8"]);
    }, 1600);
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
          "Opening the timeline…",
          "Fast-forwarding through 2028…",
          "Checking who wins the pizza argument…",
          "Looking for a sofa-related incident…",
        ]}
      />
    );
  }

  if (phase === "result" && result) {
    return (
      <ResultStage
        accent={accent}
        slug="couple-future"
        caption={`Our couple forecast 🔮 ${result.headline} See yours on zaho.app`}
        onAgain={restart}
        card={
          <ShareCard accent={accent} emoji="🔮" index={5} slug="couple-future">
            <CardKicker accent={accent}>couple forecast · {result.aAge} &amp; {result.bAge}</CardKicker>
            <CardNames left={a} right={b} accent={accent} />
            <CardSub>met {result.met} · {result.firstLine}</CardSub>
            <CardTitle size={54}>{result.headline}</CardTitle>
            <CardRows rows={result.timeline.map((t) => ({ label: t.year, value: t.event }))} accent={accent} />
            <CardSticker accent={accent}>accuracy: allegedly 🔮</CardSticker>
            <CardFacts
              accent={accent}
              facts={[
                { emoji: result.details.destination.emoji, label: "trip", value: result.details.destination.name },
                { emoji: result.details.dateIdea.emoji, label: "date idea", value: result.details.dateIdea.title },
                { emoji: result.details.spiritAnimal.emoji, label: "spirit animal", value: result.details.spiritAnimal.name },
              ]}
            />
          </ShareCard>
        }
      >
        <div className="mt-8 rounded-3xl border border-ink/12 bg-card/60 p-6">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink/65">the timeline</p>
            <span className="text-[11px] text-ink/70">4 plot points · 0 accuracy guarantees</span>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <div className="rounded-2xl border border-ink/12 bg-brand-3/35 px-4 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/65">where it started</p>
              <p className="mt-1 text-[12.5px] text-ink/75">met {result.met}</p>
            </div>
            <div className="rounded-2xl border border-ink/12 bg-brand-3/35 px-4 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/65">first “i love you”</p>
              <p className="mt-1 text-[12.5px] text-ink/75">{result.firstLine}</p>
            </div>
          </div>
          <p className="mt-3 text-[11px] text-ink/65">
            You’re {result.aAge} and {result.bAge}. That’s {Math.abs(Number(result.aAge) - Number(result.bAge))} year
            {Math.abs(Number(result.aAge) - Number(result.bAge)) === 1 ? "" : "s"} of built-in plot tension.
          </p>
          <ol className="mt-4 space-y-0">
            {result.timeline.map((item, i) => (
              <li key={item.year} className="relative flex gap-4 pb-6 last:pb-0">
                {i < result.timeline.length - 1 && <span className="absolute left-[7px] top-4 h-full w-px" style={{ background: `linear-gradient(to bottom, ${accent}88, transparent)` }} />}
                <span className="mt-1.5 size-[15px] shrink-0 rounded-full border-2" style={{ borderColor: `${accent}b3`, backgroundColor: `${accent}33` }} />
                <div>
                  <p className="font-mono text-[11px] tracking-[0.16em]" style={{ color: accent }}>{item.year}</p>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-ink/70">{item.event}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-2 flex items-center gap-3 rounded-2xl border border-ink/12 bg-ink/[0.03] px-4 py-3 text-[12px] text-ink/65">
            <span className="text-lg">🐾</span>
            Somewhere in there, you adopt a pet named <span style={{ color: accent }}>{result.petName}</span>.
          </div>
        </div>
        <RelationshipDetailsView details={result.details} accent={accent} people={[a, b]} />
      </ResultStage>
    );
  }

  return (
    <FormPanel accent={accent} title="Read the next few years" subtitle="Where you met, how old you are, and who confessed first. The timeline needs material.">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className="space-y-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Your name" value={a} onChange={(e) => setA(e.target.value)} placeholder="e.g. Aditi" maxLength={32} />
          <Field label="Their name" value={b} onChange={(e) => setB(e.target.value)} placeholder="e.g. Rahul" maxLength={32} />
        </div>
        <Field
          label="Where did you meet?"
          value={met}
          onChange={(e) => setMet(e.target.value)}
          placeholder="e.g. a friend's wedding, a group project, the comments"
          maxLength={60}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Your age"
            hint="13–99"
            type="number"
            inputMode="numeric"
            min={13}
            max={99}
            value={ageA}
            onChange={(e) => setAgeA(e.target.value)}
            placeholder="e.g. 24"
          />
          <Field
            label="Their age"
            hint="13–99"
            type="number"
            inputMode="numeric"
            min={13}
            max={99}
            value={ageB}
            onChange={(e) => setAgeB(e.target.value)}
            placeholder="e.g. 25"
          />
        </div>
        <ChoiceField label="Who said “I love you” first?" value={first} onChange={setFirst} options={firstOptions} />
        <Btn type="submit" variant="accent" accent={accent} size="lg" className="w-full" disabled={!complete} arrow>
          Predict our future
        </Btn>
        <p className="text-center text-[11px] text-ink/70">Names are mixed locally. Nothing is saved or sent anywhere.</p>
      </form>
    </FormPanel>
  );
}
