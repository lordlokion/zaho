import { useEffect, useState } from "react";
import { CardKicker, CardSticker, CardTitle, ShareCard } from "@/components/ShareCard";
import { FormPanel, Scanning, SoloForm } from "@/components/forms";
import { ResultStage } from "@/components/ResultStage";
import { Field, StatBar } from "@/components/ui";
import { useFlow, useMountParams } from "@/lib/flow";
import { celebrate } from "@/lib/celebrate";
import { intBetween, makeRng, pick, pickN, titleCase } from "@/lib/seed";
import { clearParams, setParams } from "@/lib/url";
import { recallValue, rememberValue } from "@/lib/played";

const accent = "#4ade80";

const roles = [
  "Chief Nap Officer",
  "Senior Scroll Analyst",
  "VP of Overthinking",
  "Head of Unfinished Projects",
  "Director of 'Let's Circle Back'",
  "Lead Snack Strategist",
  "Principal Vibe Consultant",
  "Global Head of Leaving on Read",
  "Chief Vibes Officer",
  "Manager of Very Important Naps",
  "Associate Director, Pending Replies",
  "Head of Notifications Ignored",
];

const perks = [
  "unlimited meetings that could have been emails",
  "a chair that reclines four degrees",
  "one (1) existential crisis per quarter",
  "free access to the good biscuit tin",
  "a laptop sticker budget",
  "work from bed, permanently",
  "a company car (it's a scooter)",
  "annual retreat to the group chat",
  "unlimited screen breaks you won't take",
  "a subscription to a calendar app you don't open",
];

const descriptions = [
  "Owns the entire lifecycle of saying 'sounds good' and then not doing it.",
  "Responsible for converting mild interest into a three-year-long unfinished project.",
  "Leads cross-functional alignment on keeping the group chat on mute.",
  "Drives strategy for avoiding phone calls and responding with 'haha yeah'.",
  "Manages a small team of tabs and one very loud video ad.",
  "Builds systems that exist only to remind you they exist.",
];

type SalaryResult = ReturnType<typeof compute>;

function compute(raw: string) {
  const name = titleCase(raw.trim() || "Someone");
  const rng = makeRng(`${raw.toLowerCase()}|salary`);
  const lakhs = pick(rng, [8, 12, 18, 25, 32, 41, 55]);
  const base = Math.round(lakhs * 0.62);
  const scroll = Math.round(lakhs * 0.18);
  const nap = Math.max(1, lakhs - base - scroll);
  return {
    name,
    lakhs,
    role: pick(rng, roles),
    perks: pickN(rng, perks, 3),
    description: pick(rng, descriptions),
    office: pick(rng, ["a corner desk nobody uses", "the fourth tab", "a bean bag with a laptop on it", "the quiet carriage", "an airport lounge, inexplicably", "your own bed, 70% of the time"]),
    base,
    scroll,
    nap,
    start: intBetween(rng, 2019, 2026),
  };
}

export default function Salary() {
  const params = useMountParams(["n"]);
  const [name, setName] = useState(() => params?.n ?? recallValue("name"));
  const [result, setResult] = useState<SalaryResult | null>(params ? compute(params.n) : null);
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
      celebrate(["#4ade80", "#86efac", "#fde68a", "#ffffff"]);
    }, 1450);
  };

  const restart = () => {
    clearParams();
    reset();
    setResult(null);
  };

  if (phase === "loading") {
    return <Scanning accent={accent} lines={["Checking the imaginary payroll…", "Adding a scroll stipend…", "Rounding up for confidence…", "Approving the nap allowance…"]} />;
  }

  if (phase === "result" && result) {
    return (
      <ResultStage
        accent={accent}
        slug="salary"
        caption={`My imaginary salary is ₹${result.lakhs} lakh/month as a ${result.role} 💸 What's yours? zaho.app`}
        onAgain={restart}
        card={
          <ShareCard accent={accent} emoji="💸" index={14} slug="salary">
            <CardKicker accent={accent}>imaginary salary slip</CardKicker>
            <div style={{ display: "flex", alignItems: "flex-start", lineHeight: 0.8 }}>
              <span style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 150, letterSpacing: "-0.05em" }}>₹{result.lakhs}</span>
              <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 54, marginTop: 18, marginLeft: 10, color: accent }}>L</span>
            </div>
            <CardTitle size={50}>{result.role}</CardTitle>
            <div style={{ fontSize: 26, color: "#f7f2e9aa" }}>per month · {result.start} onwards · fully remote, allegedly</div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              {result.perks.map((perk) => (
                <span key={perk} style={{ fontSize: 19, border: `1px solid ${accent}44`, borderRadius: 999, padding: "9px 16px", color: "#f7f2e9bb" }}>
                  {perk}
                </span>
              ))}
            </div>
            <CardSticker accent={accent}>₹{(result.lakhs * 12).toLocaleString("en-IN")} lakh / year</CardSticker>
          </ShareCard>
        }
      >
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <div className="rounded-3xl border border-emerald-300/15 bg-emerald-300/[0.04] p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/35">Compensation breakdown</p>
            <div className="mt-3 space-y-3">
              <StatBar label="Base (doing stuff)" value={Math.round((result.base / result.lakhs) * 100)} accent={accent} />
              <StatBar label="Scroll stipend" value={Math.round((result.scroll / result.lakhs) * 100)} accent={accent} />
              <StatBar label="Nap allowance" value={Math.round((result.nap / result.lakhs) * 100)} accent={accent} />
            </div>
            <p className="mt-4 text-[12px] leading-relaxed text-cream/40">
              Paid in exposure, vibes and one very sincere thank-you email.
            </p>
          </div>
          <div className="rounded-3xl border border-emerald-300/15 bg-emerald-300/[0.04] p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/35">The job, honestly</p>
            <p className="mt-2 text-[13.5px] leading-relaxed text-cream/65">{result.description}</p>
            <p className="mt-4 text-[11px] uppercase tracking-[0.16em] text-cream/30">Office</p>
            <p className="mt-1 text-[12.5px] text-cream/60">{result.office}</p>
            <div className="mt-4 flex items-center gap-2 text-[11px] text-cream/30">
              <span className="size-1.5 rounded-full bg-emerald-400" /> Offer valid in your imagination only
            </div>
          </div>
        </div>
      </ResultStage>
    );
  }

  return (
    <FormPanel accent={accent} title="What should you be earning?" subtitle="A salary slip from a parallel universe where scrolling counts as experience.">
      <SoloForm accent={accent} cta="Show my salary" disabled={!name.trim()} onSubmit={submit}>
        <Field label="Your name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Aryan" maxLength={32} />
      </SoloForm>
    </FormPanel>
  );
}
