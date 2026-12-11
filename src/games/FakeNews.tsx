import { useEffect, useState } from "react";
import { ShareCard } from "@/components/ShareCard";
import { AnswerLogic, type LogicReceipt } from "@/components/details";
import { FormPanel, Scanning, SoloForm } from "@/components/forms";
import { ResultStage } from "@/components/ResultStage";
import { ChoiceField, Field } from "@/components/ui";
import { useFlow, useMountParams } from "@/lib/flow";
import { celebrate } from "@/lib/celebrate";
import { makeRng, pick, pickN, titleCase } from "@/lib/seed";
import { clearParams, setParams } from "@/lib/url";
import { recallValue, rememberValue } from "@/lib/played";

const accent = "#C2410C";

type StoryType = "career" | "love" | "petty" | "wellness";
type Role = "victim" | "mastermind" | "legend" | "bystander";
type Tone = "breaking" | "expose" | "opinion" | "gossip";

const storyTypes: StoryType[] = ["career", "love", "petty", "wellness"];
const roles: Role[] = ["victim", "mastermind", "legend", "bystander"];
const tones: Tone[] = ["breaking", "expose", "opinion", "gossip"];

const storyLabels: Record<StoryType, string> = {
  career: "career chaos",
  love: "love life",
  petty: "petty crime",
  wellness: "wellness journey",
};

const roleLabels: Record<Role, string> = {
  victim: "the victim",
  mastermind: "the mastermind",
  legend: "the local legend",
  bystander: "the innocent bystander",
};

const toneLabels: Record<Tone, string> = {
  breaking: "breaking news",
  expose: "investigative exposé",
  opinion: "opinion piece",
  gossip: "celebrity gossip",
};

const newsQuestions = [
  {
    q: "What kind of scandal?",
    options: ["Career chaos", "Love life", "Petty crime", "Wellness journey"],
  },
  {
    q: "Your role in the story?",
    options: ["The victim", "The mastermind", "The local legend", "The innocent bystander"],
  },
  {
    q: "What's the tone?",
    options: ["Breaking news", "Investigative exposé", "Opinion piece", "Celebrity gossip"],
  },
];

const headlines: Record<StoryType, string[]> = {
  career: [
    "{name} accidentally becomes CEO after replying 'sure' to an email",
    "{name} promoted to a job nobody understands, including them",
    "{name} launches side hustle, accidentally hires entire group chat",
    "{name} breaks record for longest 'quick call'",
    "{name} resigns from job they never actually started",
    "{name} becomes first person to clear entire inbox and feel nothing",
    "{name} named 'most likely to say let's circle back' for third year",
    "{name}'s LinkedIn post declared a work of fiction",
    "{name} caught updating résumé during meeting about loyalty",
    "{name} promoted after pretending to know what 'synergy' means",
  ],
  love: [
    "{name} hard-launches relationship via a single song lyric",
    "{name} spotted holding hands with someone the group chat can't identify",
    "{name} says 'we're just friends', neighbours report otherwise",
    "{name} breaks own record for fastest reply to a crush",
    "{name} accidentally sends 'I love you' to the wrong person",
    "{name}'s situationship declared a protected heritage site",
    "{name} caught planning wedding for a first date",
    "{name} and mystery partner leave restaurant separately, fooling no one",
    "{name} admits they've been in a soft launch since 2023",
    "{name} goes public after months of suspiciously happy playlists",
  ],
  petty: [
    "{name} steals last fry, triggers local investigation",
    "{name} accused of 'accidentally' eating roommate's leftovers",
    "{name} banned from group chat for excessive spoilers",
    "{name} returns borrowed charger after 14 months, no apology",
    "{name} spotted using someone else's Netflix profile",
    "{name} leaves one (1) dish in sink, entire household in crisis",
    "{name} says 'I'm five minutes away' from another city",
    "{name} caught liking ex's photo at 2:14am",
    "{name} borrows hoodie, legally adopts it",
    "{name} named prime suspect in office mug disappearance",
  ],
  wellness: [
    "{name} completes 30-day challenge, immediately retires",
    "{name} discovers new personality through morning routine",
    "{name} drinks water and tells everyone, repeatedly",
    "{name} claims journaling changed their life, still hasn't opened it",
    "{name} goes for one walk, becomes a wellness influencer",
    "{name} replaces doomscrolling with a slightly different app",
    "{name} achieves inner peace for full four minutes",
    "{name} quits caffeine, returns to caffeine within 24 hours",
    "{name} says 'I'm listening to my body', body says pizza",
    "{name} starts meditation, ends up napping, calls it healing",
  ],
};

const bodyPools: Record<StoryType, string[]> = {
  career: [
    "The news broke shortly after a very confident 'quick call'. Colleagues describe {name} as 'technically employed' and 'emotionally in Bali'.",
    "A spokesperson for the company said the promotion was 'fully deserved' before asking what exactly {name} does.",
    "By lunchtime, the group chat had already created a farewell slide deck. Nobody knows who sent the calendar invite.",
    "Witnesses report seeing {name} open a spreadsheet, close it, and stare into the middle distance like it owed them money.",
    "The office has been advised to remain calm and stop replying-all with 'congratulations!!'.",
  ],
  love: [
    "The first clue was a playlist with a suspiciously specific title. The second was {name} smiling at their phone in public.",
    "Sources close to the couple say the relationship has been 'soft-launching for months' and 'fooling absolutely no one'.",
    "Neighbours reported hearing one very loud 'oh my god' followed by a door closing gently, which experts classify as a good sign.",
    "A single emoji was posted at 11:58pm. By midnight, three group chats had opened investigations.",
    "Neither party would confirm the relationship, but both have changed their profile picture to the same beach.",
  ],
  petty: [
    "The incident began with a fry and ended with a formal investigation. The fry has not been recovered.",
    "Security footage reportedly shows {name} looking directly at the camera before taking one (1) extra ketchup packet.",
    "The group chat has been split into two factions. One wants justice. The other wants snacks.",
    "A strongly worded message was sent at 1:07am. It has since been screenshotted, printed and laminated.",
    "Officials have asked the public to stop asking who ate the leftover pasta. The pasta knows.",
  ],
  wellness: [
    "The transformation began at 6am and was documented extensively before 6:12am.",
    "According to {name}, the new routine is 'life-changing' and 'not a phase', though the evidence remains mostly aesthetic.",
    "A nearby café confirmed the order changed from 'iced latte' to 'green juice', then back to 'iced latte' by Thursday.",
    "The group chat has been muted for the foreseeable future. Notifications regarding tea and stretching are still coming through.",
    "Experts agree the walk was nice. They are less certain about the 14-slide recap.",
  ],
};

const deckPools: Record<Tone, string[]> = {
  breaking: [
    "Sources close to the situation describe the scene as 'very on brand'.",
    "The incident occurred shortly after a very confident 'I'll be there in ten'.",
    "Authorities have asked the public to remain calm and stop tagging them.",
    "A second, equally dramatic update is expected before dinner.",
  ],
  expose: [
    "What we found inside the group chat changed everything.",
    "A paper trail of screenshots, voice notes and one suspiciously deleted message.",
    "The official story had three holes. We found all of them before lunch.",
    "Nobody wanted to talk. Everybody wanted to send a statement.",
  ],
  opinion: [
    "It's time we said what everyone is thinking out loud.",
    "This is not a scandal. It is a mirror.",
    "We have all been {name}. Some of us are still {name}.",
    "The real story is what this says about the group chat.",
  ],
  gossip: [
    "You did not hear this from us, but you definitely heard it from someone.",
    "The timeline is messy. The outfits are excellent.",
    "A source who was definitely not in the room has confirmed everything.",
    "The comments are already more interesting than the article.",
  ],
};

const quotes: Record<Role, string[]> = {
  victim: [
    "I was just standing there.",
    "I didn't even do anything. That's the worst part.",
    "I would like to go home now.",
    "This is the last time I lend anyone a charger.",
  ],
  mastermind: [
    "Everything went exactly to plan. Mostly.",
    "I'd like to thank the group chat, and my ability to look innocent.",
    "No comment. Actually, one comment: it's not that deep.",
    "If I explain it, I lose the plot. So I won't.",
  ],
  legend: [
    "I'd like to thank my fans, and my phone, and my bed.",
    "Honestly? It was a team effort. The team was me.",
    "I've been preparing for this my whole life, accidentally.",
    "Some people are born great. I was born online.",
  ],
  bystander: [
    "I was literally just here.",
    "I saw everything and I'm not saying anything.",
    "I thought it was a bit. It was not a bit.",
    "Can I be in the article? Not like that. Just, you know, in it.",
  ],
};

const reporters = [
  "our correspondent",
  "a very tired intern",
  "an anonymous source",
  "the group chat",
  "a neighbour with binoculars",
];

const cities = ["MUMBAI", "NEW DELHI", "BENGALURU", "HYDERABAD", "PUNE", "KOLKATA", "CHENNAI", "LONDON", "DUBAI", "TORONTO"];

const weathers = [
  "99% chance of group chat. Carry an umbrella and read receipts.",
  "Sunny with a late-afternoon screenshot. High of 31°C.",
  "Cloudy, dramatic, one (1) voice note expected after 10pm.",
  "Clear skies. Suspiciously clear. Check the group chat twice.",
];
const classifieds = [
  "LOST: one blue charger. Last seen in a bag that is definitely not mine.",
  "FOR SALE: three unread self-help books. Slight emotional damage.",
  "WANTED: someone who can say 'no worries' without worries.",
  "FREE: one (1) situationship. Pickup only. No refunds.",
];

type NewsResult = ReturnType<typeof compute>;

function compute(raw: string, answers: string[] = []) {
  const name = titleCase(raw.trim() || "Someone");
  const seed = [raw.toLowerCase(), answers.join("-"), "news"].join("|");
  const rng = makeRng(seed);
  const storyType = storyTypes[Number(answers[0])] ?? pick(rng, storyTypes);
  const role = roles[Number(answers[1])] ?? pick(rng, roles);
  const tone = tones[Number(answers[2])] ?? pick(rng, tones);
  const headline = pick(rng, headlines[storyType]).replaceAll("{name}", name);
  const body = pickN(rng, bodyPools[storyType], 3).map((line) =>
    line.replaceAll("{name}", name).replaceAll("{role}", roleLabels[role]),
  );
  const receipts: LogicReceipt[] = answers.flatMap((answer, index) => {
    const question = newsQuestions[index];
    const option = question?.options[Number(answer)];
    if (!question || !option) return [];
    return [
      {
        question: question.q,
        answer: option,
        points: [{ label: index === 0 ? "story type" : index === 1 ? "role" : "tone", value: 1 }],
      },
    ];
  });
  return {
    headline,
    deck: pick(rng, deckPools[tone]).replaceAll("{name}", name),
    body,
    city: pick(rng, cities),
    quote: pick(rng, quotes[role]),
    reporter: pick(rng, reporters),
    date: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }),
    page: String(2 + Math.floor(rng() * 10)),
    storyType,
    storyLabel: storyLabels[storyType],
    role,
    roleLabel: roleLabels[role],
    tone,
    toneLabel: toneLabels[tone],
    weather: pick(rng, weathers),
    classified: pick(rng, classifieds),
    receipts,
  };
}

function NewspaperCard({ result }: { result: NewsResult }) {
  const headlineSize = result.headline.length > 80 ? 42 : result.headline.length > 60 ? 50 : 58;
  return (
    <div
      style={{
        width: "100%",
        color: "#171219",
        fontFamily: "var(--font-serif)",
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}
    >
      <div
        style={{
          borderBottom: "4px double #171219",
          paddingBottom: 10,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 20,
        }}
      >
        <div style={{ fontSize: 54, lineHeight: 0.88, fontWeight: 700, letterSpacing: "-0.03em" }}>The Daily Zaho</div>
        <div
          style={{
            fontFamily: "var(--font-sans)",
            fontSize: 12,
            lineHeight: 1.45,
            letterSpacing: "0.14em",
            textAlign: "right",
            color: "#171219b3",
          }}
        >
          {result.city} · {result.date}
          <br />
          VOL. IV · NO. 20 · ₹0
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.55fr 1fr", gap: 20 }}>
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontFamily: "var(--font-sans)",
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: accent,
            }}
          >
            {result.toneLabel} · {result.storyLabel}
          </div>
          <div style={{ fontSize: headlineSize, lineHeight: 0.94, marginTop: 6, letterSpacing: "-0.025em", textWrap: "balance" }}>
            {result.headline}
          </div>
          <div style={{ fontSize: 21, lineHeight: 1.35, marginTop: 10, fontStyle: "italic", color: "#171219b3" }}>
            {result.deck}
          </div>
          <div
            style={{
              borderTop: "1px solid #17121940",
              borderBottom: "1px solid #17121940",
              margin: "10px 0",
              padding: "6px 0",
              fontFamily: "var(--font-sans)",
              fontSize: 11,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: "#17121999",
            }}
          >
            by {result.reporter} · {result.roleLabel}
          </div>
          <div style={{ fontSize: 19, lineHeight: 1.42, color: "#171219cc" }}>
            <span style={{ float: "left", fontFamily: "var(--font-serif)", fontSize: 64, lineHeight: 0.76, paddingRight: 8 }}>
              {result.body[0].charAt(0)}
            </span>
            {result.body[0].slice(1)}
          </div>
          <div style={{ fontSize: 16, lineHeight: 1.4, marginTop: 8, color: "#171219b3" }}>{result.body[1]}</div>
        </div>

        <aside style={{ borderLeft: "1px solid #17121940", paddingLeft: 14, display: "flex", flexDirection: "column", gap: 12 }}>
          <div>
            <div style={{ fontFamily: "var(--font-sans)", fontSize: 11, letterSpacing: "0.18em", borderBottom: "1px solid #171219", paddingBottom: 4 }}>
              THE QUOTE
            </div>
            <div style={{ fontSize: 19, lineHeight: 1.35, marginTop: 7 }}>“{result.quote}”</div>
            <div style={{ fontFamily: "var(--font-sans)", fontSize: 10, lineHeight: 1.4, color: "#17121999", marginTop: 5 }}>
              — the person concerned, probably
            </div>
          </div>
          <div>
            <div style={{ fontFamily: "var(--font-sans)", fontSize: 11, letterSpacing: "0.18em", borderBottom: "1px solid #171219", paddingBottom: 4 }}>
              WEATHER
            </div>
            <div style={{ fontSize: 15, lineHeight: 1.4, marginTop: 6 }}>{result.weather}</div>
          </div>
          <div>
            <div style={{ fontFamily: "var(--font-sans)", fontSize: 11, letterSpacing: "0.18em", borderBottom: "1px solid #171219", paddingBottom: 4 }}>
              CLASSIFIEDS
            </div>
            <div style={{ fontSize: 14, lineHeight: 1.4, marginTop: 6 }}>{result.classified}</div>
          </div>
          <div
            style={{
              marginTop: "auto",
              border: "2px solid #171219",
              padding: "8px 10px",
              textAlign: "center",
              transform: "rotate(-2deg)",
            }}
          >
            <div style={{ fontFamily: "var(--font-sans)", fontSize: 10, letterSpacing: "0.18em" }}>NOT REAL</div>
            <div style={{ fontSize: 18 }}>PAGE {result.page}</div>
          </div>
        </aside>
      </div>

      <div
        style={{
          borderTop: "1px solid #17121940",
          paddingTop: 7,
          display: "flex",
          justifyContent: "space-between",
          fontFamily: "var(--font-sans)",
          fontSize: 10,
          letterSpacing: "0.14em",
          color: "#17121999",
        }}
      >
        <span>ZAHO.APP/G/FAKE-NEWS</span>
        <span>TRY YOURS →</span>
      </div>
    </div>
  );
}

function NewspaperPage({ result }: { result: NewsResult }) {
  return (
    <div className="mt-8 overflow-hidden rounded-[28px] border border-ink/15 bg-[#f7efdf] p-5 text-[#171219] shadow-[8px_8px_0_#17121910] sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b-4 border-double border-[#171219] pb-4">
        <div className="font-serif text-4xl leading-[0.9] tracking-[-0.03em] sm:text-6xl">The Daily Zaho</div>
        <div className="text-right font-mono text-[10px] leading-relaxed tracking-[0.14em] text-[#17121999]">
          {result.city} · {result.date}
          <br />
          VOL. IV · NO. 20 · ₹0
        </div>
      </div>
      <div className="mt-4 grid gap-6 lg:grid-cols-[1.55fr_1fr]">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: accent }}>
            {result.toneLabel} · {result.storyLabel}
          </p>
          <h2 className="mt-2 font-serif text-[30px] leading-[0.96] tracking-[-0.02em] sm:text-[46px]">{result.headline}</h2>
          <p className="mt-3 font-serif text-[17px] italic leading-[1.4] text-[#171219b3] sm:text-[20px]">{result.deck}</p>
          <div className="mt-3 border-y border-[#17121940] py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#17121999]">
            by {result.reporter} · {result.roleLabel}
          </div>
          <div className="mt-3 columns-1 gap-5 text-[13px] leading-[1.7] text-[#171219cc] sm:columns-2">
            {result.body.map((paragraph, index) => (
              <p key={index} className={index === 0 ? "mb-2 first-letter:float-left first-letter:mr-2 first-letter:font-serif first-letter:text-5xl first-letter:leading-[0.8]" : "mb-2"}>
                {paragraph}
              </p>
            ))}
          </div>
        </div>
        <aside className="border-t border-[#17121940] pt-4 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
          <div className="font-mono text-[10px] tracking-[0.18em]">THE QUOTE</div>
          <blockquote className="mt-1 font-serif text-[20px] leading-[1.35]">“{result.quote}”</blockquote>
          <p className="mt-1 text-[10px] leading-relaxed text-[#17121999]">— the person concerned, probably</p>
          <div className="mt-4 border-t border-[#17121930] pt-3">
            <div className="font-mono text-[10px] tracking-[0.18em]">WEATHER</div>
            <p className="mt-1 text-[12px] leading-[1.6]">{result.weather}</p>
          </div>
          <div className="mt-3 border-t border-[#17121930] pt-3">
            <div className="font-mono text-[10px] tracking-[0.18em]">CLASSIFIEDS</div>
            <p className="mt-1 text-[12px] leading-[1.6]">{result.classified}</p>
          </div>
          <div className="mt-5 inline-block -rotate-2 border-2 border-[#171219] px-3 py-2 text-center">
            <div className="font-mono text-[9px] tracking-[0.18em]">NOT REAL</div>
            <div className="font-serif text-lg">PAGE {result.page}</div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function FakeNews() {
  const params = useMountParams(["n"], ["q"]);
  const [name, setName] = useState(() => params?.n ?? recallValue("name"));
  const [answers, setAnswers] = useState<string[]>(() => (params?.q ? params.q.split("-").slice(0, newsQuestions.length) : []));
  const [result, setResult] = useState<NewsResult | null>(() =>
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

  const complete = Boolean(name.trim()) && newsQuestions.every((_, index) => Boolean(answers[index]));

  const submit = () => {
    if (!complete) return;
    reveal(() => {
      setResult(compute(name, answers));
      celebrate(["#facc15", "#f97316", "#fef3c7", "#ffffff"]);
    }, 1300);
  };

  const restart = () => {
    clearParams();
    reset();
    setAnswers([]);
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
            <NewspaperCard result={result} />
          </ShareCard>
        }
      >
        <NewspaperPage result={result} />
        <AnswerLogic
          receipts={result.receipts}
          accent={accent}
          title="why this headline"
          note="The story type, your role and the tone each shaped the front page. The rest is a slow news day."
        />
      </ResultStage>
    );
  }

  return (
    <FormPanel accent={accent} title="Front page material" subtitle="Your name, three editorial decisions and a headline nobody fact-checked.">
      <SoloForm accent={accent} cta="Generate headline" disabled={!complete} onSubmit={submit}>
        <Field label="Your name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Aryan" maxLength={32} />
        {newsQuestions.map((question, index) => (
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
