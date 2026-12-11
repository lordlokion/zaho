import { useEffect, useState } from "react";
import { ShareCard } from "@/components/ShareCard";
import { FormPanel, Scanning, SoloForm } from "@/components/forms";
import { ResultStage } from "@/components/ResultStage";
import { Field } from "@/components/ui";
import { useFlow, useMountParams } from "@/lib/flow";
import { celebrate } from "@/lib/celebrate";
import { makeRng, pick, titleCase } from "@/lib/seed";
import { clearParams, setParams } from "@/lib/url";
import { recallValue, rememberValue } from "@/lib/played";

const accent = "#fbbf24";

const headlines = [
  "{name} breaks world record for sleeping through an alarm",
  "{name} accidentally becomes mayor after replying 'sure' to an email",
  "{name} found alive and well inside a group chat",
  "{name} rejects offer to leave the house, cites 'low battery'",
  "{name}'s notes app declared a national heritage site",
  "{name} wins award for best excuse to cancel plans",
  "{name} spotted at gym; staff unable to confirm",
  "{name} becomes first person to finish entire Netflix queue",
  "{name} says 'let's meet soon', experts remain skeptical",
  "{name} admits they've been winging it since 2019",
  "{name} crowned most likely to say 'no worries' with worries",
  "{name}'s phone battery files for divorce",
  "{name} launches business, closes it in three days",
  "{name} walks into glass door, blames architecture",
  "{name} accidentally replies-all to the entire family",
  "{name} discovered to be three raccoons in a hoodie",
  "{name} breaks silence with a voice note nobody requested",
  "{name} named 'most likely to be on their phone' for fifth year",
  "{name}'s tea goes cold for the fourth consecutive time",
  "{name} cancels plans with themselves",
];

const subheads = [
  "Sources close to the situation describe the scene as 'very on brand'.",
  "Neighbours reported hearing a single, lengthy sigh.",
  "The incident occurred shortly after a very confident 'I'll be there in ten'.",
  "Authorities have asked the public to remain calm and stop tagging them.",
  "Experts are calling it 'the most predictable development of the year'.",
  "A spokesperson declined to comment, then sent a 14-minute voice note.",
  "It is unclear how this will affect the group chat, which remains on mute.",
  "Witnesses say they 'saw this coming from the other side of the city'.",
];

const cities = ["MUMBAI", "NEW DELHI", "BENGALURU", "HYDERABAD", "PUNE", "KOLKATA", "CHENNAI", "LONDON", "DUBAI", "TORONTO"];

const quotes = [
  "I was just resting my eyes.",
  "It's a lifestyle choice at this point.",
  "I'd like to thank my phone, and my bed.",
  "No comment. Actually, one comment: it's not that deep.",
  "I've been preparing for this my whole life, accidentally.",
];

type NewsResult = ReturnType<typeof compute>;

function compute(raw: string) {
  const name = titleCase(raw.trim() || "Someone");
  const rng = makeRng(`${raw.toLowerCase()}|news`);
  return {
    headline: pick(rng, headlines).replace("{name}", name),
    subhead: pick(rng, subheads),
    city: pick(rng, cities),
    quote: pick(rng, quotes),
    reporter: pick(rng, ["our correspondent", "a very tired intern", "an anonymous source", "the group chat"]),
    date: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }),
    page: String(2 + Math.floor(rng() * 10)),
  };
}

export default function FakeNews() {
  const params = useMountParams(["n"]);
  const [name, setName] = useState(() => params?.n ?? recallValue("name"));
  const [result, setResult] = useState<NewsResult | null>(params ? compute(params.n) : null);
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
      celebrate(["#facc15", "#f97316", "#fef3c7", "#ffffff"]);
    }, 1300);
  };

  const restart = () => {
    clearParams();
    reset();
    setResult(null);
  };

  if (phase === "loading") {
    return <Scanning accent={accent} lines={["Calling the newsroom…", "Inventing a reliable source…", "Checking the spelling of your name…", "Going to press…"]} />;
  }

  if (phase === "result" && result) {
    return (
      <ResultStage
        accent={accent}
        slug="fake-news"
        caption={`Breaking: "${result.headline}" 📰 Make your own headline on zaho.app`}
        onAgain={restart}
        card={
          <ShareCard
            accent={accent}
            emoji="📰"
            index={12}
            slug="fake-news"
            tone="paper"
            background="radial-gradient(100% 80% at 20% 0%, #fffaf0 0%, transparent 60%), radial-gradient(80% 70% at 100% 100%, #e7d7bd 0%, transparent 65%), linear-gradient(170deg, #f6efe2 0%, #ece1d0 100%)"
          >
            <div style={{ color: "#171219", width: "100%" }}>
              <div
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: 46,
                  letterSpacing: "0.02em",
                  borderBottom: "4px double #171219",
                  paddingBottom: 14,
                  display: "flex",
                  alignItems: "baseline",
                  justifyContent: "space-between",
                }}
              >
                The Daily Zaho
                <span style={{ fontFamily: "var(--font-sans)", fontSize: 16, letterSpacing: "0.18em", color: "#17121988" }}>
                  VOL. I · ₹0
                </span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 16, letterSpacing: "0.12em", color: "#17121999", marginTop: 12 }}>
                <span>{result.city}</span>
                <span>{result.date.toUpperCase()}</span>
                <span>PAGE {result.page}</span>
              </div>
              <div
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: 74,
                  lineHeight: 0.98,
                  marginTop: 34,
                  letterSpacing: "-0.02em",
                  textWrap: "balance",
                }}
              >
                {result.headline}
              </div>
              <div style={{ fontSize: 27, lineHeight: 1.45, marginTop: 24, color: "#171219bb", fontFamily: "var(--font-serif)" }}>
                {result.subhead}
              </div>
              <div style={{ borderTop: "1px solid #17121933", marginTop: 30, paddingTop: 18, fontSize: 21, fontStyle: "italic", color: "#17121999" }}>
                “{result.quote}” — the person concerned, probably
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 18, color: "#17121988" }}>
              <span>Reported by {result.reporter}</span>
              <span
                style={{
                  background: accent,
                  color: "#171219",
                  padding: "10px 18px",
                  borderRadius: 999,
                  fontWeight: 700,
                  transform: "rotate(-3deg)",
                  fontSize: 17,
                  letterSpacing: "0.08em",
                }}
              >
                BREAKING · NOT REAL
              </span>
            </div>
          </ShareCard>
        }
      >
        <div className="mt-8 rounded-3xl border border-yellow-300/15 bg-yellow-300/[0.04] p-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/55">The full story, allegedly</p>
          <p className="mt-2 text-[13.5px] leading-relaxed text-cream/65">
            {result.city.charAt(0) + result.city.slice(1).toLowerCase()} was left reeling today after{" "}
            <span className="text-yellow-200">{result.headline.split(",")[0]}</span>. According to {result.reporter},
            the situation escalated quickly and then, somehow, became a group chat.
          </p>
          <p className="mt-3 text-[12.5px] leading-relaxed text-cream/65">
            Officials have advised the public to stop sending the article to the person it's about. Sources confirm
            they have already seen it.
          </p>
        </div>
      </ResultStage>
    );
  }

  return (
    <FormPanel accent={accent} title="Front page material" subtitle="Your name, a slow news day and a headline nobody fact-checked.">
      <SoloForm accent={accent} cta="Generate headline" disabled={!name.trim()} onSubmit={submit}>
        <Field label="Your name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Aryan" maxLength={32} />
      </SoloForm>
    </FormPanel>
  );
}
