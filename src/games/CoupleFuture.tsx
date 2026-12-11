import { useEffect, useState } from "react";
import { CardKicker, CardNames, CardRows, CardSticker, CardTitle, ShareCard } from "@/components/ShareCard";
import { DuoForm, FormPanel, Scanning } from "@/components/forms";
import { ResultStage } from "@/components/ResultStage";
import { useFlow, useMountParams } from "@/lib/flow";
import { celebrate } from "@/lib/celebrate";
import { intBetween, key, makeRng, pickN } from "@/lib/seed";
import { clearParams, setParams } from "@/lib/url";
import { recallValue, rememberValue } from "@/lib/played";

const accent = "#fb7185";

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

type FutureResult = ReturnType<typeof compute>;

function compute(a: string, b: string) {
  const rng = makeRng(key(a, b) + "|future");
  const start = 2027 + intBetween(rng, 0, 2);
  const picked = pickN(rng, events, 4);
  let year = start;
  const timeline = picked.map((event, i) => {
    year += i === 0 ? 0 : intBetween(rng, 0, 2);
    return { year: String(year), event };
  });
  const marriageYear = String(start + 2 + intBetween(rng, 0, 2));
  const fightYear = String(Number(marriageYear) + 1);
  return {
    timeline,
    marriageYear,
    fightYear,
    headline: `Married in ${marriageYear}, fighting over pizza in ${fightYear}.`,
    petName: pickN(rng, ["Momo", "Crumbs", "Nimbu", "Sir Biscuit", "Tofu", "Bean"], 1)[0],
  };
}

export default function CoupleFuture() {
  const params = useMountParams(["a", "b"]);
  const [a, setA] = useState(() => params?.a ?? recallValue("name"));
  const [b, setB] = useState(() => params?.b ?? recallValue("crush"));
  const [result, setResult] = useState<FutureResult | null>(params ? compute(params.a, params.b) : null);
  const { phase, reveal, reset } = useFlow(params ? "result" : "form");

  useEffect(() => {
    if (phase === "result" && result) {
      setParams({ a: a.trim(), b: b.trim() });
      rememberValue("name", a);
      rememberValue("crush", b);
    }
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = () => {
    reveal(() => {
      setResult(compute(a, b));
      celebrate(["#a78bfa", "#c084fc", "#f0abfc", "#fbcfe8"]);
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
            <CardKicker accent={accent}>couple forecast</CardKicker>
            <CardNames left={a} right={b} accent={accent} />
            <CardTitle size={54}>{result.headline}</CardTitle>
            <CardRows rows={result.timeline.map((t) => ({ label: t.year, value: t.event }))} accent={accent} />
            <CardSticker accent={accent}>accuracy: allegedly 🔮</CardSticker>
          </ShareCard>
        }
      >
        <div className="mt-8 rounded-3xl border border-white/12 bg-white/[0.04] p-6">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/55">the timeline</p>
            <span className="text-[11px] text-cream/60">4 plot points · 0 accuracy guarantees</span>
          </div>
          <ol className="mt-4 space-y-0">
            {result.timeline.map((item, i) => (
              <li key={item.year} className="relative flex gap-4 pb-6 last:pb-0">
                {i < result.timeline.length - 1 && <span className="absolute left-[7px] top-4 h-full w-px" style={{ background: `linear-gradient(to bottom, ${accent}88, transparent)` }} />}
                <span className="mt-1.5 size-[15px] shrink-0 rounded-full border-2" style={{ borderColor: `${accent}b3`, backgroundColor: `${accent}33` }} />
                <div>
                  <p className="font-mono text-[11px] tracking-[0.16em]" style={{ color: `${accent}dd` }}>{item.year}</p>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-cream/70">{item.event}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-2 flex items-center gap-3 rounded-2xl border border-white/12 bg-white/[0.03] px-4 py-3 text-[12px] text-cream/65">
            <span className="text-lg">🐾</span>
            Somewhere in there, you adopt a pet named <span style={{ color: accent }}>{result.petName}</span>.
          </div>
        </div>
      </ResultStage>
    );
  }

  return (
    <FormPanel accent={accent} title="Read the next few years" subtitle="A completely made-up timeline for two completely real people.">
      <DuoForm
        a={a}
        b={b}
        setA={setA}
        setB={setB}
        labelA="Your name"
        labelB="Their name"
        placeholderA="e.g. Aditi"
        placeholderB="e.g. Rahul"
        accent={accent}
        cta="Predict our future"
        onSubmit={submit}
      />
    </FormPanel>
  );
}
