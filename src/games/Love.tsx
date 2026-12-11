import { useEffect, useState, type CSSProperties } from "react";
import { CardKicker, CardNames, CardStat, CardSticker, CardTitle, ShareCard } from "@/components/ShareCard";
import { DuoForm, FormPanel, Scanning } from "@/components/forms";
import { ResultStage } from "@/components/ResultStage";
import { StatBar } from "@/components/ui";
import { useCountUp, useFlow, useMountParams } from "@/lib/flow";
import { celebrate } from "@/lib/celebrate";
import { intBetween, key, makeRng, pickN, vibeScore } from "@/lib/seed";
import { clearParams, setParams } from "@/lib/url";
import { recallValue, rememberValue } from "@/lib/played";

const accent = "#fb7185";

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

type LoveResult = ReturnType<typeof compute>;

function compute(a: string, b: string) {
  const seed = key(a, b) + "|love";
  const rng = makeRng(seed);
  const score = vibeScore(seed, 47, 99);
  const chemistry = Math.min(100, Math.max(35, score + intBetween(rng, -7, 7)));
  const chaos = intBetween(rng, 48, 99);
  const longevity = Math.min(100, Math.max(28, Math.round((score + chemistry) / 2 + intBetween(rng, -9, 8))));
  const verdict = verdicts.find((v) => score >= v.min) ?? verdicts[verdicts.length - 1];
  return {
    score,
    chemistry,
    chaos,
    longevity,
    ...verdict,
    receipt: pickN(rng, receipts, 3),
  };
}

export default function Love() {
  const params = useMountParams(["a", "b"]);
  const [a, setA] = useState(() => params?.a ?? recallValue("name"));
  const [b, setB] = useState(() => params?.b ?? recallValue("crush"));
  const [result, setResult] = useState<LoveResult | null>(params ? compute(params.a!, params.b!) : null);
  const { phase, reveal, reset } = useFlow(params ? "result" : "form");
  const shown = useCountUp(result?.score ?? 0);

  useEffect(() => {
    if (phase === "result" && result) {
      setParams({ a: a.trim(), b: b.trim() });
      rememberValue("name", a);
      rememberValue("crush", b);
    }
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = () => {
    reveal(() => {
      const next = compute(a, b);
      setResult(next);
      celebrate(["#fb7185", "#f0abfc", "#f9a8d4", "#fde68a"]);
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
            <CardKicker accent={accent}>love compatibility</CardKicker>
            <CardStat value={result.score} suffix="%" accent={accent} />
            <CardNames left={a} right={b} accent={accent} />
            <CardTitle size={62}>{result.title}</CardTitle>
            <CardSticker accent={accent}>{result.tag}</CardSticker>
          </ShareCard>
        }
      >
        <div className="mt-8 rounded-3xl border border-white/12 bg-white/[0.03] p-6">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/55">the breakdown</p>
              <h3 className="display mt-1 text-2xl">
                {shown}% <span className="ml-2 text-cream/55">· {result.title}</span>
              </h3>
            </div>
            <span className="text-2xl">📈</span>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <StatBar label="Chemistry" value={result.chemistry} accent={accent} />
            <StatBar label="Chaos" value={result.chaos} accent={accent} />
            <StatBar label="Longevity" value={result.longevity} accent={accent} />
          </div>
          <div className="mt-5 border-t border-white/12 pt-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/55">your shared evidence</p>
            <ul className="mt-2.5 space-y-1.5">
              {result.receipt.map((item) => (
                <li key={item} className="flex items-start gap-2 text-[12.5px] text-cream/70">
                  <span className="mt-1.5 size-1 shrink-0 rounded-full" style={{ backgroundColor: accent }} />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="mt-4 text-center text-[11px] leading-relaxed text-cream/60">
          Send this link to {b.trim() || "them"} and watch the read receipt do its thing.
        </p>
      </ResultStage>
    );
  }

  return (
    <FormPanel accent={accent} title="Two names. One extremely official score." subtitle="There is no algorithm. There is vibes, math, and your name in lowercase.">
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
        cta="Calculate our love"
        onSubmit={submit}
      />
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
