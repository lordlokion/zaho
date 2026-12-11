import { useEffect, useState } from "react";
import { CardKicker, CardSticker, CardTitle, ShareCard } from "@/components/ShareCard";
import { FormPanel, Scanning, SoloForm } from "@/components/forms";
import { ResultStage } from "@/components/ResultStage";
import { Field, StatBar } from "@/components/ui";
import { useFlow, useMountParams } from "@/lib/flow";
import { celebrate } from "@/lib/celebrate";
import { intBetween, makeRng, pick, titleCase } from "@/lib/seed";
import { clearParams, setParams } from "@/lib/url";
import { recallValue, rememberValue } from "@/lib/played";

const accent = "#f97316";

const roasts = [
  "your screen time is longer than your CV",
  "you say 'I'll do it tomorrow' like tomorrow is a real place",
  "your notes app has more unfinished projects than a government",
  "you're the reason group chats need a mute button",
  "your search history could end a friendship. Not yours. Someone else's.",
  "you have the confidence of a person who hasn't checked their bank balance",
  "you're not 'bad at texting', you're just not that into anyone",
  "your camera roll is 80% screenshots of things you'll never read",
  "you call it 'being spontaneous'. Your friends call it 'why are we in Goa'",
  "your Spotify Wrapped is one song and a cry for help",
  "you've been 'about to start the gym' since 2019",
  "your life is a group project and you're the one who didn't read the brief",
  "you have 47 tabs open and one of them is playing audio",
  "you'd rather rewatch the same show than make a decision",
  "you're the human equivalent of a 'we need to talk' text",
  "your alibi is always 'I was sleepy'",
  "your bank app has an 'are you sure?' notification just for you",
  "you've got main character energy and guest star punctuality",
  "you're not mysterious, you just don't reply",
  "your best quality is that you're not on the group call",
  "you decorate with one poster and call it a vibe",
  "your future is bright, mostly because you keep leaving the lights on",
  "you treat 'seen at 11:58pm' as a personality trait",
  "you've turned 'let's catch up' into a recurring calendar event that never happens",
];

const spice = ["mild but pointed", "medium rare", "feral", "burned at the edges", "illegally accurate"];
const comebacks = [
  "Nothing. Sit with it.",
  "Say 'okay but you love me' and leave.",
  "Send them a voice note. Make it weird.",
  "Reply with a screenshot of this card.",
  "Accept it. Growth is uncomfortable.",
  "Roast them back, but make it about their sleep schedule.",
];

type RoastResult = ReturnType<typeof compute>;

function compute(raw: string) {
  const name = titleCase(raw.trim() || "You");
  const seed = `${raw.toLowerCase()}|roast`;
  const rng = makeRng(seed);
  const line = pick(rng, roasts);
  return {
    name,
    line: `${name}, ${line}.`,
    spice: pick(rng, spice),
    comeback: pick(rng, comebacks),
    intensity: intBetween(rng, 72, 99),
    accuracy: intBetween(rng, 81, 99),
    emoji: pick(rng, ["🔥", "💀", "😭", "🫠", "🫡"]),
  };
}

export default function Roast() {
  const params = useMountParams(["n"]);
  const [name, setName] = useState(() => params?.n ?? recallValue("name"));
  const [result, setResult] = useState<RoastResult | null>(params ? compute(params.n) : null);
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
      celebrate(["#f97316", "#facc15", "#fb7185", "#fdba74"]);
    });
  };

  const restart = () => {
    clearParams();
    reset();
    setResult(null);
  };

  if (phase === "loading") {
    return <Scanning accent={accent} lines={["Reading you to filth…", "Fact-checking the roast…", "Adding one unnecessary detail…", "Sharpening the punchline…"]} />;
  }

  if (phase === "result" && result) {
    return (
      <ResultStage
        accent={accent}
        slug="roast"
        caption={`I got roasted on zaho.app: "${result.line}" ${result.emoji} Your turn.`}
        onAgain={restart}
        card={
          <ShareCard accent={accent} emoji="🔥" index={11} slug="roast">
            <CardKicker accent={accent}>personalised roast</CardKicker>
            <div style={{ fontSize: 76, lineHeight: 0.9 }}>{result.emoji}</div>
            <CardTitle size={54}>{result.line}</CardTitle>
            <div style={{ fontSize: 26, color: `${accent}cc`, letterSpacing: "0.02em" }}>spice level: {result.spice}</div>
            <CardSticker accent={accent}>accuracy: {result.accuracy}%</CardSticker>
          </ShareCard>
        }
      >
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <div className="rounded-3xl border border-orange-400/15 bg-orange-400/[0.04] p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/35">Roast report</p>
            <div className="mt-3 space-y-3">
              <StatBar label="Spice" value={result.intensity} accent={accent} />
              <StatBar label="Accuracy" value={result.accuracy} accent={accent} />
            </div>
            <p className="mt-4 text-[12px] leading-relaxed text-cream/40">
              This is affection with better pacing. Nobody is actually mad.
            </p>
          </div>
          <div className="rounded-3xl border border-orange-400/15 bg-orange-400/[0.04] p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/35">Suggested response</p>
            <p className="mt-2 text-[13.5px] leading-relaxed text-cream/70">{result.comeback}</p>
            <p className="mt-4 text-[11px] text-cream/30">Or just send them this card. It's more efficient.</p>
          </div>
        </div>
      </ResultStage>
    );
  }

  return (
    <FormPanel accent={accent} title="Enter a name. Receive damage." subtitle="A personalised roast, generated with love and absolutely no restraint.">
      <SoloForm accent={accent} cta="Roast me" disabled={!name.trim()} onSubmit={submit}>
        <Field label="Name to roast" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Aryan" maxLength={32} />
      </SoloForm>
    </FormPanel>
  );
}
