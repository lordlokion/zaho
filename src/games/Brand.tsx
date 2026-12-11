import { useEffect, useState } from "react";
import { CardKicker, CardSticker, CardTitle, ShareCard } from "@/components/ShareCard";
import { AnswerLogic, type LogicReceipt } from "@/components/details";
import { FormPanel, Scanning, SoloForm } from "@/components/forms";
import { ResultStage } from "@/components/ResultStage";
import { ChoiceField, Field } from "@/components/ui";
import { useFlow, useMountParams } from "@/lib/flow";
import { celebrate } from "@/lib/celebrate";
import { intBetween, makeRng, pick, titleCase } from "@/lib/seed";
import { clearParams, setParams } from "@/lib/url";
import { recallValue, rememberValue } from "@/lib/played";

const accent = "#6D28D9";

const categories = [
  { name: "quiet luxury", product: "a single very good coat", price: "₹1,24,000", voice: "whispers, never explains" },
  { name: "streetwear", product: "a hoodie with one cryptic word on it", price: "₹18,500", voice: "sells out in 40 seconds" },
  { name: "skincare", product: "a serum with a number instead of a name", price: "₹6,400", voice: "clinically mysterious" },
  { name: "jewellery", product: "a ring that looks like it has a history", price: "₹92,000", voice: "inherited, never bought" },
  { name: "fragrance", product: "a candle called 'Sunday, 4pm'", price: "₹12,800", voice: "smells like a memory you don't have" },
  { name: "home objects", product: "a chair nobody is allowed to sit on", price: "₹2,40,000", voice: "beige, but make it threatening" },
  { name: "café", product: "a flat white with a mandatory story", price: "₹480", voice: "no Wi-Fi, on purpose" },
  { name: "publishing", product: "a very thin book about taste", price: "₹3,200", voice: "impossible to finish, constantly quoted" },
];

const taglines = [
  "For people who already know.",
  "Quietly expensive since forever.",
  "Less. But make it unaffordable.",
  "Objects for a life you're manifesting.",
  "Not for everyone. Barely for you.",
  "Designed in a very small room.",
  "The opposite of a sale.",
  "Heritage, allegedly.",
];

const brandVibes = ["quiet luxury", "streetwear", "skincare", "fragrance"];
const brandAudiences = [
  "people who already know",
  "the group chat, eventually",
  "your ex, specifically",
  "the algorithm",
];
const brandDrops = [
  "a limited run of 40",
  "a waitlist you'll never clear",
  "one colourway, one weekend",
  "a pop-up in a city you can't pronounce",
];

const brandQuestions = [
  {
    q: "Pick the brand's energy",
    options: ["Quiet luxury, no logo, no explanation", "Streetwear with one cryptic word", "Skincare that sounds like chemistry", "Fragrance named after a feeling"],
  },
  {
    q: "Who is it actually for?",
    options: ["People who already know", "The group chat, eventually", "Your ex, specifically", "The algorithm"],
  },
  {
    q: "How impossible is it to buy?",
    options: ["One object, no restock", "A waitlist with a waitlist", "A global drop that sells out in 40 seconds", "You have to know someone"],
  },
];

type BrandResult = ReturnType<typeof compute>;

function compute(raw: string, answers: string[] = []) {
  const name = titleCase(raw.trim() || "Anonymous");
  const seed = [raw.toLowerCase(), answers.join("-"), "brand"].join("|");
  const rng = makeRng(seed);
  const vibe = brandVibes[Number(answers[0])] ?? pick(rng, brandVibes);
  const category = categories.find((entry) => entry.name === vibe) ?? pick(rng, categories);
  const audience = brandAudiences[Number(answers[1])] ?? pick(rng, brandAudiences);
  const drop = brandDrops[Number(answers[2])] ?? pick(rng, [
    "a limited run of 40",
    "one colourway, one weekend",
    "a waitlist you'll never clear",
    "a pop-up in a city you can't pronounce",
  ]);
  const formats = [
    `${name.toUpperCase()}®`,
    `MAISON ${name.toUpperCase()}`,
    `${name.toUpperCase()} ATELIER`,
    `${name.toUpperCase()} & CO.`,
    `STUDIO ${name.toUpperCase()}`,
  ];
  const brand = pick(rng, formats);
  const receipts: LogicReceipt[] = answers.flatMap((answer, index) => {
    const question = brandQuestions[index];
    const option = question?.options[Number(answer)];
    if (!question || !option) return [];
    return [
      {
        question: question.q,
        answer: option,
        points: [
          {
            label: index === 0 ? "category" : index === 1 ? "audience" : "distribution",
            value: 1,
          },
        ],
      },
    ];
  });
  return {
    brand,
    name,
    category,
    year: intBetween(rng, 1998, 2021),
    tagline: pick(rng, taglines),
    monogram: name.slice(0, 1).toUpperCase() + (name.split(" ")[1]?.slice(0, 1).toUpperCase() ?? "·"),
    drop,
    audience,
    founder: pick(rng, ["a former architect", "a very private family", "an ex-editor who left fashion", "a person who only wears black", "someone who hates the word 'brand'"]),
    receipts,
  };
}

export default function Brand() {
  const params = useMountParams(["n"], ["q"]);
  const [name, setName] = useState(() => params?.n ?? recallValue("name"));
  const [answers, setAnswers] = useState<string[]>(() => (params?.q ? params.q.split("-").slice(0, brandQuestions.length) : []));
  const [result, setResult] = useState<BrandResult | null>(() =>
    params ? compute(params.n, params.q ? params.q.split("-") : []) : null,
  );
  const { phase, reveal, reset } = useFlow(params ? "result" : "form");

  useEffect(() => {
    if (phase === "result" && result) {
      const query: Record<string, string> = { n: name.trim() };
      if (answers.some(Boolean)) query.q = answers.join("-");
      setParams(query);
      rememberValue("name", name);
    }
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const complete = Boolean(name.trim()) && brandQuestions.every((_, index) => Boolean(answers[index]));

  const submit = () => {
    if (!complete) return;
    reveal(() => {
      setResult(compute(name, answers));
      celebrate(["#d4a373", "#f5e6d3", "#fbbf24", "#ffffff"]);
    }, 1450);
  };

  const restart = () => {
    clearParams();
    reset();
    setAnswers([]);
    setResult(null);
  };

  if (phase === "loading") {
    return <Scanning accent={accent} lines={["Registering the trademark…", "Choosing a font nobody can afford…", "Rejecting 12 taglines…", "Adding a mysterious founding year…"]} />;
  }

  if (phase === "result" && result) {
    return (
      <ResultStage
        accent={accent}
        slug="brand"
        caption={`My luxury brand is ${result.brand} — ${result.category.name}. Est. ${result.year}. Make yours on zaho.app`}
        onAgain={restart}
        card={
          <ShareCard
            accent={accent}
            emoji="🖋️"
            index={9}
            slug="brand"
            background="radial-gradient(90% 70% at 15% -10%, #b4530933 0%, transparent 55%), radial-gradient(70% 60% at 100% 100%, #f59e0b22 0%, transparent 60%), linear-gradient(160deg, #fffaf1 0%, #f7edda 55%, #efe2ca 100%)"
          >
            <CardKicker accent={accent}>est. {result.year} · {result.category.name}</CardKicker>
            <div
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: result.brand.length > 16 ? 88 : 112,
                lineHeight: 0.95,
                letterSpacing: "-0.02em",
                color: "#17111f",
                textWrap: "balance",
              }}
            >
              {result.brand}
            </div>
            <div style={{ width: 90, height: 1, background: `${accent}88` }} />
            <CardTitle size={40}>{result.tagline}</CardTitle>
            <div style={{ display: "flex", gap: 40, marginTop: 8 }}>
              <div>
                <div style={{ fontSize: 17, letterSpacing: "0.2em", color: "#17111f99" }}>FIRST OBJECT</div>
                <div style={{ fontSize: 26, marginTop: 6, color: "#17111fcc" }}>{result.category.product}</div>
              </div>
              <div>
                <div style={{ fontSize: 17, letterSpacing: "0.2em", color: "#17111f99" }}>RETAIL</div>
                <div style={{ fontSize: 26, marginTop: 6, color: `${accent}` }}>{result.category.price}</div>
              </div>
            </div>
            <CardSticker accent={accent}>{result.monogram} · since {result.year}</CardSticker>
          </ShareCard>
        }
      >
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <div className="rounded-3xl border border-amber-200/10 bg-amber-200/[0.03] p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink/65">Brand notes</p>
            <dl className="mt-3 space-y-3 text-[12.5px]">
              {[
                ["Founder", result.founder],
                ["Category", result.category.name],
                ["Audience", result.audience],
                ["Voice", result.category.voice],
                ["First drop", result.drop],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-6 border-b border-ink/12 pb-2 last:border-0">
                  <dt className="text-ink/65">{label}</dt>
                  <dd className="text-right text-ink/70">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="flex flex-col justify-between rounded-3xl border border-amber-200/10 bg-amber-200/[0.03] p-5">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink/65">If this were real</p>
              <p className="mt-3 font-serif text-2xl leading-snug text-ink/85">“{result.tagline}”</p>
              <p className="mt-3 text-[12px] leading-relaxed text-ink/70">
                A {result.category.name} label with one product, no sizes, and a waitlist that exists purely for
                the plot. You'd still try to buy it.
              </p>
            </div>
            <div className="mt-5 flex items-center gap-3">
              <span className="grid size-12 place-items-center rounded-full border border-amber-700/25 font-serif text-lg text-amber-800">
                {result.monogram}
              </span>
              <span className="text-[11px] uppercase tracking-[0.18em] text-ink/65">{result.brand}</span>
            </div>
          </div>
        </div>
        <AnswerLogic
          receipts={result.receipts}
          accent={accent}
          title="why this brand"
          note="Your answers set the category, audience and distribution. The rest is founding-year mystique."
        />
      </ResultStage>
    );
  }

  return (
    <FormPanel accent={accent} title="Your name, but luxury" subtitle="A name, three taste decisions, and a founding year nobody can verify. The waitlist starts now.">
      <SoloForm accent={accent} cta="Found my brand" disabled={!complete} onSubmit={submit}>
        <Field label="Your name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Aryan" maxLength={32} />
        {brandQuestions.map((question, index) => (
          <ChoiceField
            key={question.q}
            label={question.q}
            value={answers[index] ?? ""}
            onChange={(value) =>
              setAnswers((previous) => {
                const next = [...previous];
                next[index] = value;
                return next;
              })
            }
            options={question.options.map((option, optionIndex) => ({
              value: String(optionIndex),
              label: option,
            }))}
          />
        ))}
      </SoloForm>
    </FormPanel>
  );
}
