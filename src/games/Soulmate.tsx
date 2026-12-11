import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { CardFacts, CardKicker, CardSticker, CardSub, CardTitle, ShareCard } from "@/components/ShareCard";
import { RelationshipDetailsView } from "@/components/RelationshipDetails";
import { FormPanel, Scanning, SoloForm } from "@/components/forms";
import { ResultStage } from "@/components/ResultStage";
import { ChoiceField, Field } from "@/components/ui";
import { useFlow, useMountParams } from "@/lib/flow";
import { celebrate } from "@/lib/celebrate";
import { buildRelationshipDetails } from "@/lib/relationship";
import { makeRng, pick } from "@/lib/seed";
import { clearParams, setParams } from "@/lib/url";
import { recallValue, rememberValue } from "@/lib/played";

const accent = "#D81B60";

const places = [
  "on a delayed flight you almost didn't take",
  "in the comments section of a very niche video",
  "at a wedding you almost skipped",
  "in a coffee queue at 8:07 in the morning",
  "at a bookstore, reaching for the same book",
  "on a group project neither of you wanted",
  "at the gym, on the one day you actually went",
  "in a language-learning app's group chat",
  "at a friend's birthday, hiding from the same person",
  "on a train, two seats apart, both out of battery",
];

const months = ["January", "March", "April", "June", "August", "September", "October", "December"];

const signs = [
  "they will text first. You will overthink it.",
  "you'll know within four minutes of meeting.",
  "there will be a playlist involved. An embarrassing one.",
  "they will remember a tiny thing you said once.",
  "it starts as an argument about food. It always does.",
  "you'll both pretend you didn't see each other first.",
];

const suffix = ["a", "i", "n", "r", "s", "v", "el", "ia"];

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

type SoulResult = ReturnType<typeof compute>;

function compute(name: string, city = "", age = "", gender = "") {
  const aAge = validAge(age) ? age : "23";
  const rng = makeRng([name, city, aAge, gender, "soulmate"].join("|"));
  const letters = "ABCDEFGHIJKLMNOPRSTVWZ".split("");
  const first = pick(rng, letters);
  const second = pick(
    rng,
    letters.filter((l) => l !== first),
  );
  const basePlace = pick(rng, places);
  const place = city.trim() ? `${basePlace}, probably near ${city.trim()}` : basePlace;
  const chance = Math.round(72 + rng() * 27);
  return {
    first,
    second,
    place,
    month: pick(rng, months),
    sign: pick(rng, signs),
    nameShape: `${first}${pick(rng, suffix)}${second.toLowerCase()}`,
    chance,
    aAge,
    city: city.trim(),
    genderLabel: prettyGender(gender),
    details: buildRelationshipDetails([name, city, aAge, gender, "soulmate"].join("|"), "soulmate", chance),
  };
}

export default function Soulmate() {
  const params = useMountParams(["n"], ["c", "age", "g"]);
  const [name, setName] = useState(() => params?.n ?? recallValue("name"));
  const [city, setCity] = useState(() => params?.c ?? "");
  const [age, setAge] = useState(() => params?.age ?? "");
  const [gender, setGender] = useState(() => params?.g ?? "");
  const [result, setResult] = useState<SoulResult | null>(() =>
    params ? compute(params.n, params.c, params.age, params.g) : null,
  );
  const { phase, reveal, reset } = useFlow(params ? "result" : "form");

  useEffect(() => {
    if (phase === "result" && result) {
      const query: Record<string, string> = { n: name.trim() };
      if (city.trim()) query.c = city.trim();
      if (validAge(age)) query.age = age;
      if (gender) query.g = gender;
      setParams(query);
      rememberValue("name", name);
    }
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const complete = name.trim().length > 0 && city.trim().length > 0 && validAge(age) && Boolean(gender);

  const submit = () => {
    if (!complete) return;
    reveal(() => {
      setResult(compute(name, city, age, gender));
      celebrate(["#D81B60", "#e879f9", "#a78bfa", "#f0abfc"]);
    }, 1550);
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
          "Shuffling the alphabet…",
          "Checking the timeline for a meet-cute…",
          "Asking the moon for a hint…",
          "Narrowing it down to one very lucky letter…",
        ]}
      />
    );
  }

  if (phase === "result" && result) {
    const identity = [result.aAge, result.city, result.genderLabel].filter(Boolean).join(" · ");
    return (
      <ResultStage
        accent={accent}
        slug="soulmate"
        caption={`My soulmate's name starts with ${result.first} 💕 (${result.chance}% match) — find yours on zaho.app`}
        onAgain={restart}
        card={
          <ShareCard accent={accent} emoji="💌" index={3} slug="soulmate">
            <div className="flex flex-col items-center text-center" style={{ gap: 18 }}>
              <CardKicker accent={accent}>soulmate initial</CardKicker>
              <div
                style={{
                  width: 300,
                  height: 300,
                  borderRadius: "50%",
                  display: "grid",
                  placeItems: "center",
                  border: `2px solid ${accent}55`,
                  background: `radial-gradient(circle at 32% 26%, #fffaf0, ${accent}18 62%, ${accent}0d)`,
                  boxShadow: `0 24px 70px -32px ${accent}88, inset 0 0 80px -30px ${accent}44`,
                }}
              >
                <motion.span
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 140, damping: 14 }}
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 800,
                    fontSize: 206,
                    lineHeight: 0.8,
                    letterSpacing: "-0.06em",
                    color: "#17111f",
                    textShadow: `0 12px 50px ${accent}55`,
                  }}
                >
                  {result.first}
                </motion.span>
              </div>
              <CardTitle size={52}>Their name starts with {result.first}</CardTitle>
              <CardSub>
                {result.details.traits[0].emoji} {result.details.traits[0].title} +{" "}
                {result.details.traits[1].emoji} {result.details.traits[1].title}
              </CardSub>
              {identity && <CardSub>{identity} · manifesting in progress</CardSub>}
              <CardSticker accent={accent}>{result.chance}% cosmic certainty</CardSticker>
              <CardFacts
                accent={accent}
                facts={[
                  { emoji: "🎨", label: "lucky color", value: result.details.luckyColor.name },
                  { emoji: result.details.spiritAnimal.emoji, label: "spirit animal", value: result.details.spiritAnimal.name },
                  { emoji: result.details.luckyDay.emoji, label: "manifest day", value: result.details.luckyDay.name },
                ]}
              />
            </div>
          </ShareCard>
        }
      >
        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          {[
            { label: "Where you'll meet", value: result.place, emoji: "📍" },
            { label: "When it happens", value: result.month, emoji: "🗓️" },
            { label: "Second letter", value: result.second, emoji: "🔤" },
          ].map((item) => (
            <div key={item.label} className="rounded-3xl border border-ink/12 bg-card/60 p-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/65">{item.label}</p>
              <p className="mt-2 flex items-start gap-2 text-[13px] leading-relaxed text-ink/70">
                <span>{item.emoji}</span> {item.value}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-center text-[12px] leading-relaxed text-ink/65">
          Their name is probably <span style={{ color: accent }}>{result.nameShape}…</span> or not. The universe is
          mysterious. Your group chat is not.
        </p>
        <RelationshipDetailsView details={result.details} accent={accent} people={[name, "your soulmate"]} />
      </ResultStage>
    );
  }

  return (
    <FormPanel
      accent={accent}
      title="The universe has a letter for you"
      subtitle="Name, city, age, gender. The universe needs context before it commits to a first letter."
    >
      <SoloForm
        accent={accent}
        cta="Reveal my initial"
        disabled={!complete}
        onSubmit={submit}
        note="Runs on your device. Nothing is uploaded."
      >
        <Field
          label="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Aryan"
          maxLength={32}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="City"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="e.g. Mumbai"
            maxLength={40}
          />
          <Field
            label="Age"
            hint="13–99"
            type="number"
            inputMode="numeric"
            min={13}
            max={99}
            value={age}
            onChange={(e) => setAge(e.target.value)}
            placeholder="e.g. 23"
          />
        </div>
        <ChoiceField label="Gender" value={gender} onChange={setGender} options={genders} />
      </SoloForm>
    </FormPanel>
  );
}
