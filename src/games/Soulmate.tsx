import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { CardKicker, CardSticker, CardSub, CardTitle, ShareCard } from "@/components/ShareCard";
import { FormPanel, Scanning, SoloForm } from "@/components/forms";
import { ResultStage } from "@/components/ResultStage";
import { Field } from "@/components/ui";
import { useFlow, useMountParams } from "@/lib/flow";
import { celebrate } from "@/lib/celebrate";
import { key, makeRng, pick } from "@/lib/seed";
import { clearParams, setParams } from "@/lib/url";
import { recallValue, rememberValue } from "@/lib/played";

const accent = "#fb7185";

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

type SoulResult = ReturnType<typeof compute>;

function compute(name: string) {
  const rng = makeRng(key(name, "soulmate"));
  const letters = "ABCDEFGHIJKLMNOPRSTVWZ".split("");
  const first = pick(rng, letters);
  const second = pick(
    rng,
    letters.filter((l) => l !== first),
  );
  return {
    first,
    second,
    place: pick(rng, places),
    month: pick(rng, months),
    sign: pick(rng, signs),
    nameShape: `${first}${pick(rng, suffix)}${second.toLowerCase()}`,
    chance: Math.round(72 + rng() * 27),
  };
}

export default function Soulmate() {
  const params = useMountParams(["n"]);
  const [name, setName] = useState(() => params?.n ?? recallValue("name"));
  const [result, setResult] = useState<SoulResult | null>(params ? compute(params.n) : null);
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
      celebrate(["#c084fc", "#e879f9", "#a78bfa", "#f0abfc"]);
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
    return (
      <ResultStage
        accent={accent}
        slug="soulmate"
        caption={`My soulmate's name starts with ${result.first} 💕 (${result.chance}% match) — find yours on zaho.app`}
        onAgain={restart}
        card={
          <ShareCard accent={accent} emoji="💌" index={3} slug="soulmate">
            <div className="flex flex-col items-center text-center" style={{ gap: 22 }}>
              <CardKicker accent={accent}>soulmate initial</CardKicker>
              <div
                style={{
                  width: 400,
                  height: 400,
                  borderRadius: "50%",
                  display: "grid",
                  placeItems: "center",
                  border: `2px solid ${accent}55`,
                  background: `radial-gradient(circle at 32% 26%, ${accent}55, #0d0a14 70%)`,
                  boxShadow: `0 0 120px -20px ${accent}88, inset 0 0 80px -20px ${accent}44`,
                }}
              >
                <motion.span
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 140, damping: 14 }}
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 800,
                    fontSize: 260,
                    lineHeight: 0.8,
                    letterSpacing: "-0.06em",
                    color: "#f7f2e9",
                    textShadow: `0 0 80px ${accent}`,
                  }}
                >
                  {result.first}
                </motion.span>
              </div>
              <CardTitle size={54}>Their name starts with {result.first}</CardTitle>
              <CardSub>{result.sign}</CardSub>
              <CardSticker accent={accent}>{result.chance}% cosmic certainty</CardSticker>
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
            <div key={item.label} className="rounded-3xl border border-white/12 bg-white/[0.04] p-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cream/55">{item.label}</p>
              <p className="mt-2 flex items-start gap-2 text-[13px] leading-relaxed text-cream/70">
                <span>{item.emoji}</span> {item.value}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-center text-[12px] leading-relaxed text-cream/55">
          Their name is probably <span className="text-fuchsia-300">{result.nameShape}…</span> or not. The universe is
          mysterious. Your group chat is not.
        </p>
      </ResultStage>
    );
  }

  return (
    <FormPanel accent={accent} title="The universe has a letter for you" subtitle="One name in, one initial out. Accuracy is not the point. Drama is.">
      <SoloForm accent={accent} cta="Reveal my initial" disabled={!name.trim()} onSubmit={submit}>
        <Field
          label="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Aryan"
          maxLength={32}
        />
      </SoloForm>
    </FormPanel>
  );
}
