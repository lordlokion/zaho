import { useEffect, useState } from "react";
import { CardKicker, CardSticker, CardTitle, ShareCard } from "@/components/ShareCard";
import { FormPanel, Scanning } from "@/components/forms";
import { ResultStage } from "@/components/ResultStage";
import { Btn } from "@/components/ui";
import { useFlow, useMountParams } from "@/lib/flow";
import { celebrate } from "@/lib/celebrate";
import { cleanName, makeRng, pickN } from "@/lib/seed";
import { clearParams, setParams } from "@/lib/url";
import { copyText } from "@/lib/share";
import { Check } from "@/components/icons";

const accent = "#fbbf24";

const titlePool = [
  "Most likely to start a group chat",
  "Biggest foodie, no contest",
  "Certified drama magnet",
  "The mom friend",
  "Most likely to be late",
  "Biggest liar (lovingly)",
  "Unofficial group photographer",
  "Chief chaos coordinator",
  "Most likely to ghost, then reappear",
  "Best advice, worst timing",
  "Most likely to move cities on a whim",
  "Chief gossip officer",
  "The one who actually replies",
  "Famous for something silly, soon",
  "Designated driver, forever",
  "Most likely to date a stranger from a wedding",
  "Keeper of the group's secrets",
  "Most likely to become a lifestyle influencer",
];

const emojis = ["👑", "🍟", "🎭", "🫂", "⏰", "🤥", "📸", "🌀", "👻", "💬", "✈️", "📰", "📱", "🌟", "🚗", "💍", "🤐", "🌿"];

type Ranked = { name: string; title: string; emoji: string };

function compute(names: string[], nonce: number): Ranked[] {
  const clean = names.map(cleanName).filter(Boolean);
  const rng = makeRng(clean.join("|") + "|rank|" + nonce);
  const chosen = pickN(
    rng,
    titlePool.map((title, i) => ({ title, emoji: emojis[i] })),
    clean.length,
  );
  return clean.map((name, i) => ({ name, title: chosen[i]?.title ?? "Certified legend", emoji: chosen[i]?.emoji ?? "⭐" }));
}

export default function RankFriends() {
  const params = useMountParams(["n", "s"]);
  const [names, setNames] = useState<string[]>(() => {
    if (params?.n) return params.n.split("~").slice(0, 6);
    return ["", "", "", "", ""];
  });
  const [nonce, setNonce] = useState(() => Number(params?.s ?? 0));
  const [result, setResult] = useState<Ranked[] | null>(params?.n ? compute(params.n.split("~"), Number(params.s)) : null);
  const [copied, setCopied] = useState(false);
  const { phase, reveal, reset } = useFlow(params ? "result" : "form");

  useEffect(() => {
    if (phase === "result" && result) {
      setParams({ n: names.filter((n) => n.trim()).join("~"), s: String(nonce) });
    }
  }, [phase, nonce]); // eslint-disable-line react-hooks/exhaustive-deps

  const filled = names.filter((n) => n.trim()).length;

  const submit = () => {
    if (filled < 3) return;
    reveal(() => {
      setResult(compute(names, 0));
      setNonce(0);
      celebrate(["#fbbf24", "#fde68a", "#fb923c", "#ffffff"]);
    }, 1400);
  };

  const restart = () => {
    clearParams();
    reset();
    setResult(null);
  };

  const reshuffle = () => {
    const next = nonce + 1;
    setNonce(next);
    setResult(compute(names, next));
    celebrate(["#fbbf24", "#fde68a", "#fb923c"]);
  };

  const copyRanking = async () => {
    if (!result) return;
    const text = [
      "OFFICIAL FRIEND RANKING 🏆",
      ...result.map((r, i) => `${i + 1}. ${r.name} — ${r.title}`),
      "rank yours on zaho.app",
    ].join("\n");
    const ok = await copyText(text);
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2000);
  };

  if (phase === "loading") {
    return <Scanning accent={accent} lines={["Counting the group chat members…", "Assigning official titles…", "Checking who's most likely to be late…", "Notarising the results…"]} />;
  }

  if (phase === "result" && result) {
    return (
      <ResultStage
        accent={accent}
        slug="rank-friends"
        againLabel="Change friends"
        caption={`The official friend ranking 🏆 ${result.map((r, i) => `${i + 1}. ${r.name} (${r.title})`).join(" · ")}`}
        onAgain={restart}
        card={
          <ShareCard accent={accent} emoji="🏆" index={19} slug="rank-friends">
            <CardKicker accent={accent}>official friend ranking</CardKicker>
            <CardTitle size={56}>The group chat, ranked.</CardTitle>
            <div style={{ display: "flex", flexDirection: "column" }}>
              {result.map((item, i) => (
                <div
                  key={`${item.name}-${i}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 18,
                    padding: "18px 0",
                    borderBottom: i === result.length - 1 ? "none" : "1px solid #ffffff14",
                  }}
                >
                  <span style={{ fontFamily: "var(--font-display)", fontSize: 30, color: `${accent}bb`, minWidth: 36 }}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span style={{ fontSize: 32, fontWeight: 600, flex: 1 }}>{item.name}</span>
                  <span style={{ fontSize: 23, color: "#f7f2e9aa", textAlign: "right", maxWidth: 420 }}>
                    {item.emoji} {item.title}
                  </span>
                </div>
              ))}
            </div>
            <CardSticker accent={accent}>not up for debate</CardSticker>
          </ShareCard>
        }
      >
        <div className="mt-8 rounded-3xl border border-yellow-300/15 bg-yellow-300/[0.04] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/35">The full ranking</p>
            <span className="text-[11px] text-cream/30">{result.length} friends · 0 appeals allowed</span>
          </div>
          <ul className="mt-3 space-y-2.5">
            {result.map((item, i) => (
              <li key={`${item.name}-row`} className="flex items-center gap-3 rounded-2xl border border-white/8 bg-white/[0.02] px-4 py-3">
                <span className="display w-7 text-lg text-amber-300/70">{i + 1}</span>
                <span className="flex-1 text-[13.5px] font-medium text-cream/80">{item.name}</span>
                <span className="text-right text-[12px] text-cream/50">
                  {item.emoji} {item.title}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            <Btn variant="soft" size="sm" onClick={reshuffle}>
              🎲 Reshuffle titles
            </Btn>
            <Btn variant="soft" size="sm" onClick={copyRanking}>
              {copied ? <Check className="size-3.5 text-emerald-300" /> : "📋"} {copied ? "Copied" : "Copy for the group chat"}
            </Btn>
            <Btn variant="ghost" size="sm" onClick={restart}>
              Edit names
            </Btn>
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-cream/30">
            Titles are randomly assigned. Please direct all complaints to the group chat, not to us.
          </p>
        </div>
      </ResultStage>
    );
  }

  return (
    <FormPanel accent={accent} title="Add five friends. Start a war." subtitle="Everyone gets an official title. Nobody gets to appeal. At least three names required.">
      <div className="space-y-3">
        {names.map((name, i) => (
          <label key={i} className="flex items-center gap-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/5 text-[11px] text-cream/40">
              {i + 1}
            </span>
            <input
              value={name}
              onChange={(e) => setNames((prev) => prev.map((n, ni) => (ni === i ? e.target.value : n)))}
              placeholder={["e.g. Aditi", "e.g. Rahul", "e.g. Sana", "e.g. Kabir", "e.g. Meera"][i]}
              maxLength={24}
              className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 text-[14px] outline-none transition focus:border-white/30 placeholder:text-cream/20"
            />
          </label>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between">
        <p className="text-[11px] text-cream/30">{filled} / 5 added</p>
        {names.length < 6 && (
          <button type="button" onClick={() => setNames((prev) => [...prev, ""])} className="text-[11px] text-cream/45 transition hover:text-cream">
            + one more
          </button>
        )}
      </div>
      <div className="mt-4">
        <Btn variant="accent" accent={accent} size="lg" className="w-full" onClick={submit} disabled={filled < 3} arrow>
          Rank my friends
        </Btn>
      </div>
      <p className="mt-2 text-center text-[11px] text-cream/30">Runs on your device. The group chat will never know.</p>
    </FormPanel>
  );
}
