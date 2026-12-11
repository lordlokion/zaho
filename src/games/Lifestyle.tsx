import { useEffect, useState } from "react";
import { CardKicker, CardRows, CardSticker, CardTitle, ShareCard } from "@/components/ShareCard";
import { FormPanel, Scanning, SoloForm } from "@/components/forms";
import { ResultStage } from "@/components/ResultStage";
import { Field } from "@/components/ui";
import { useFlow, useMountParams } from "@/lib/flow";
import { celebrate } from "@/lib/celebrate";
import { intBetween, makeRng, pick, pickN } from "@/lib/seed";
import { clearParams, setParams } from "@/lib/url";
import { recallValue, rememberValue } from "@/lib/played";

const accent = "#fbbf24";

const cities = [
  "Lisbon, in a flat with too many stairs",
  "Bali, but the quiet part nobody posts",
  "Bengaluru, in a nicer building than now",
  "Tokyo, in an apartment the size of a good mood",
  "a farmhouse two hours outside Jaipur",
  "New York, somehow, on a writer's budget",
  "Goa, off-season, permanently",
  "Zurich, because someone has to be calm",
  "a small town with one very good bakery",
];

const homes = [
  "a beach house with too many windows",
  "a rented apartment with excellent light",
  "a farmhouse you inherited mysteriously",
  "a loft above a coffee shop you co-own",
  "a one-bedroom with a balcony and strong opinions",
  "a house with a mango tree and a spare room",
];

const jobs = [
  "creative director of something pleasantly vague",
  "founder of a one-person studio with a two-year waitlist",
  "consultant who says 'it depends' and charges for it",
  "freelance illustrator with a suspiciously calm inbox",
  "author of one very good book and no sequels",
  "head of a team that genuinely likes you",
  "photographer who only shoots film, obviously",
  "product person who left tech to make jam",
];

const pets = [
  "a cat named after a spice",
  "a very old dog with a very good coat",
  "two cats who tolerate each other",
  "a rescue dog that now runs the house",
  "a plant collection with one survivor",
  "a neighbourhood cat that pretends to be yours",
];

const weekends = [
  "farmers market, long lunch, accidental nap",
  "a swim, a book, zero notifications",
  "driving somewhere with no destination",
  "hosting dinner for six and regretting the seventh",
  "a gallery, a coffee, a very slow walk home",
  "a train ride to a town with one restaurant",
];

const coffees = [
  "an oat flat white, extra hot, no sugar",
  "black coffee in a cup you bought on a trip",
  "a filter coffee made with unnecessary ceremony",
  "iced latte, even in December",
  "chai, but the fancy kind",
  "espresso, because you're in a hurry to nowhere",
];

type LifestyleResult = ReturnType<typeof compute>;

function compute(raw: string) {
  const seed = `${raw.toLowerCase()}|lifestyle`;
  const rng = makeRng(seed);
  const city = pick(rng, cities);
  const home = pick(rng, homes);
  const job = pick(rng, jobs);
  const pet = pick(rng, pets);
  const weekend = pick(rng, weekends);
  const coffee = pick(rng, coffees);
  const income = pickN(rng, ["enough to stop checking the bill", "more than you tell people", "less than your cousin thinks", "exactly what you need, annoyingly"], 1)[0];
  return {
    city,
    home,
    job,
    pet,
    weekend,
    coffee,
    income,
    year: intBetween(rng, 2030, 2035),
    headline: `${home.charAt(0).toUpperCase() + home.slice(1)}, ${coffee.split(",")[0]} and unlimited vacations.`,
    score: intBetween(rng, 84, 99),
    rows: [
      { label: "Home", value: home },
      { label: "Work", value: job },
      { label: "Pet", value: pet },
      { label: "Weekend", value: weekend },
    ],
  };
}

export default function Lifestyle() {
  const params = useMountParams(["n"]);
  const [name, setName] = useState(() => params?.n ?? recallValue("name"));
  const [result, setResult] = useState<LifestyleResult | null>(params ? compute(params.n) : null);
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
      celebrate(["#fbbf24", "#fb923c", "#fde68a", "#a7f3d0"]);
    });
  };

  const restart = () => {
    clearParams();
    reset();
    setResult(null);
  };

  if (phase === "loading") {
    return <Scanning accent={accent} lines={["Booking a one-way flight…", "Checking property prices somewhere warm…", "Adopting a cat called Cardamom…", "Clearing your calendar forever…"]} />;
  }

  if (phase === "result" && result) {
    return (
      <ResultStage
        accent={accent}
        slug="lifestyle"
        caption={`My future lifestyle: ${result.city}, ${result.job}. Apparently. Find yours on zaho.app 🌴`}
        onAgain={restart}
        card={
          <ShareCard accent={accent} emoji="🌴" index={10} slug="lifestyle">
            <CardKicker accent={accent}>lifestyle forecast · {result.year}</CardKicker>
            <CardTitle size={58}>{result.headline}</CardTitle>
            <CardRows rows={result.rows} accent={accent} />
            <CardSticker accent={accent}>{result.score}% manifesting</CardSticker>
          </ShareCard>
        }
      >
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <div className="rounded-3xl border border-amber-300/15 bg-amber-300/[0.04] p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/35">The full picture</p>
            <p className="mt-2 text-[13.5px] leading-relaxed text-cream/65">
              By {result.year} you're in <span className="text-amber-200">{result.city}</span>, doing{" "}
              <span className="text-amber-200">{result.job}</span>. You share the place with{" "}
              <span className="text-amber-200">{result.pet}</span>. The coffee order is{" "}
              <span className="text-amber-200">{result.coffee}</span>.
            </p>
            <p className="mt-3 text-[12px] text-cream/40">Weekends: {result.weekend}.</p>
          </div>
          <div className="rounded-3xl border border-amber-300/15 bg-amber-300/[0.04] p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/35">Money situation</p>
            <p className="display mt-2 text-2xl text-amber-200">{result.income}</p>
            <div className="mt-4 flex items-end gap-1.5">
              {[38, 52, 44, 66, 58, 78, 70, 92].map((h, i) => (
                <span key={i} className="w-full rounded-t-sm bg-gradient-to-t from-amber-500/30 to-amber-300/80" style={{ height: `${h}px` }} />
              ))}
            </div>
            <p className="mt-3 text-[11px] text-cream/35">A completely real chart of a completely made-up decade.</p>
          </div>
        </div>
      </ResultStage>
    );
  }

  return (
    <FormPanel accent={accent} title="Where do you end up?" subtitle="A suspiciously specific forecast about your flat, your job and your coffee.">
      <SoloForm accent={accent} cta="Show my future" disabled={!name.trim()} onSubmit={submit}>
        <Field label="Your name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Aryan" maxLength={32} />
      </SoloForm>
    </FormPanel>
  );
}
