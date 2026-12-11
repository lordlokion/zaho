import { useRef, useState } from "react";
import { motion } from "motion/react";
import { CardKicker, CardSticker, CardTitle, ShareCard } from "@/components/ShareCard";
import { FormPanel } from "@/components/forms";
import { ResultStage } from "@/components/ResultStage";
import { Btn, Field } from "@/components/ui";
import { celebrate } from "@/lib/celebrate";
import { useMountParams } from "@/lib/flow";
import { titleCase } from "@/lib/seed";
import { clearParams, setParams } from "@/lib/url";

const accent = "#0E7490";

type Stage = "setup" | "handoff" | "guess" | "reveal" | "result";

type Guess = { value: number; diff: number };

export default function GuessAge() {
  const params = useMountParams(["n", "age"], ["g"]);
  const sharedAge = Number(params?.age);
  const sharedGuesses = (params?.g ?? "")
    .split(",")
    .map(Number)
    .filter((value) => Number.isFinite(value) && value >= 1 && value <= 120);
  const sharedResult =
    Boolean(params?.n?.trim()) &&
    Number.isFinite(sharedAge) &&
    sharedAge >= 10 &&
    sharedAge <= 99 &&
    sharedGuesses.length > 0;

  const [stage, setStage] = useState<Stage>(sharedResult ? "result" : "setup");
  const [name, setName] = useState(() => params?.n ?? "");
  const [age, setAge] = useState(() => params?.age ?? "");
  const [photo, setPhoto] = useState("");
  const [guess, setGuess] = useState("");
  const [guesses, setGuesses] = useState<Guess[]>(() =>
    sharedResult ? sharedGuesses.map((value) => ({ value, diff: value - sharedAge })) : [],
  );
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const real = Number(age);
  const valid = name.trim().length > 0 && Number.isFinite(real) && real >= 10 && real <= 99;

  const onFile = (file: File | undefined) => {
    if (!file) return;
    if (file.size > 6 * 1024 * 1024) {
      setError("That photo is over 6MB. Try a smaller one — it stays on your device either way.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setPhoto(String(reader.result));
    reader.readAsDataURL(file);
    setError("");
  };

  const start = () => {
    if (!valid) {
      setError("Add a name and an age between 10 and 99.");
      return;
    }
    setError("");
    setStage("handoff");
  };

  const submitGuess = () => {
    const value = Number(guess);
    if (!Number.isFinite(value) || value < 1 || value > 120) return;
    const next = [...guesses, { value, diff: value - real }];
    setGuesses(next);
    setStage("reveal");
    celebrate(["#fb7185", "#f0abfc", "#fde68a", "#67e8f9"]);
  };

  const finish = () => {
    setParams({
      n: name.trim(),
      age: String(real),
      g: guesses.map((g) => g.value).join(","),
    });
    setStage("result");
    celebrate(["#fb7185", "#f0abfc", "#fde68a"]);
  };

  const reset = () => {
    clearParams();
    setStage("setup");
    setGuesses([]);
    setGuess("");
    setError("");
    setPhoto("");
    setAge("");
    setName("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const last = guesses[guesses.length - 1];
  const verdict = (diff: number) => {
    const abs = Math.abs(diff);
    if (abs === 0) return { text: "Exactly right. That's either love or a spreadsheet.", emoji: "🎯" };
    if (abs <= 2) return { text: "Painfully close. You've done this before.", emoji: "😮" };
    if (abs <= 5) return { text: "Flattering. We'll allow it.", emoji: "😌" };
    return { text: "You're being nice. Or you need glasses.", emoji: "🫠" };
  };

  if (stage === "result") {
    const low = Math.min(...guesses.map((g) => g.value));
    const high = Math.max(...guesses.map((g) => g.value));
    const headline =
      guesses.length === 0
        ? `I'm ${real}. Nobody guessed. Bold.`
        : `I'm ${real}. The guesses ranged from ${low} to ${high}.`;
    return (
      <ResultStage
        accent={accent}
        slug="guess-my-age"
        restartLabel="Play again"
        caption={`I'm ${real} and the group chat guessed ${low}–${high} 😭 Guess my age on zaho.app`}
        onAgain={reset}
        card={
          <ShareCard accent={accent} emoji="🫣" index={17} slug="guess-my-age">
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 22 }}>
              <CardKicker accent={accent}>guess my age</CardKicker>
              {photo ? (
                <img
                  src={photo}
                  alt=""
                  style={{
                    width: 300,
                    height: 300,
                    objectFit: "cover",
                    borderRadius: "50%",
                    border: `4px solid ${accent}88`,
                    boxShadow: `0 30px 90px -30px ${accent}`,
                  }}
                />
              ) : (
                <div
                  style={{
                    width: 280,
                    height: 280,
                    borderRadius: "50%",
                    display: "grid",
                    placeItems: "center",
                    fontSize: 130,
                    background: `radial-gradient(circle at 30% 25%, ${accent}66, #0d0a14 70%)`,
                    border: `2px solid ${accent}55`,
                  }}
                >
                  🫣
                </div>
              )}
              <CardTitle size={62}>{headline}</CardTitle>
              <CardSticker accent={accent}>{guesses.length} guesser{guesses.length === 1 ? "" : "s"} · {titleCase(name)}</CardSticker>
            </div>
          </ShareCard>
        }
      >
        <div className="mt-8 rounded-3xl border border-ink/12 bg-ink/[0.04] p-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink/65">The evidence</p>
          {guesses.length === 0 ? (
            <p className="mt-2 text-[13px] text-ink/65">No guesses recorded. The card is still shareable, but the story is weaker.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {guesses.map((g, i) => (
                <li key={i} className="flex items-center justify-between rounded-xl border border-ink/12 bg-ink/[0.04] px-3 py-2 text-[12.5px]">
                  <span className="text-ink/65">Guesser {i + 1}</span>
                  <span className="text-ink/80">guessed {g.value}</span>
                  <span className={g.diff === 0 ? "text-success" : "text-danger"}>
                    {g.diff === 0 ? "exact" : g.diff > 0 ? `+${g.diff}` : g.diff}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-[11px] leading-relaxed text-ink/70">
            Photos stay on this device. The result link carries the age and guesses so the card reopens exactly.
            Nothing is uploaded to a server.
          </p>
        </div>
      </ResultStage>
    );
  }

  if (stage === "handoff") {
    return (
      <div className="mx-auto max-w-lg">
        <div className="relative overflow-hidden rounded-[32px] border border-ink/12 bg-card/80 p-6 text-center sm:p-8">
          <div className="pointer-events-none absolute inset-x-0 -top-20 mx-auto size-56 rounded-full blur-3xl" style={{ backgroundColor: `${accent}22` }} />
          <div className="relative">
            <div className="mx-auto grid size-20 place-items-center rounded-3xl text-4xl" style={{ backgroundColor: `${accent}22` }}>📱</div>
            <h2 className="display mt-5 text-2xl sm:text-3xl">Pass the phone.</h2>
            <p className="mx-auto mt-2 max-w-xs text-[13px] leading-relaxed text-ink/65">
              Everyone guesses {titleCase(name)}'s age. The answer stays hidden until they commit. No take-backs.
            </p>
            <Btn variant="accent" accent={accent} size="lg" className="mt-6 w-full" onClick={() => setStage("guess")} arrow>
              I'm ready to guess
            </Btn>
            {guesses.length > 0 && (
              <button
                type="button"
                onClick={finish}
                className="mt-4 text-[12px] text-ink/70 underline decoration-ink/20 underline-offset-4 transition hover:text-ink"
              >
                Finish and see the card ({guesses.length} guess{guesses.length === 1 ? "" : "es"})
              </button>
            )}
            <p className="mt-4 text-[10.5px] text-ink/65">One device. One big reveal. Zero data collection.</p>
          </div>
        </div>
      </div>
    );
  }

  if (stage === "guess") {
    return (
      <div className="mx-auto max-w-lg">
        <FormPanel accent={accent} title="How old do they look?" subtitle="Be honest. They will see this. Eventually.">
          {photo && (
            <div className="mb-5 flex justify-center">
              <img src={photo} alt="" className="size-40 rounded-full border-2 object-cover" style={{ borderColor: `${accent}66` }} />
            </div>
          )}
          <Field
            label="Your guess"
            type="number"
            inputMode="numeric"
            min={1}
            max={120}
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
            placeholder="e.g. 24"
          />
          <Btn variant="accent" accent={accent} size="lg" className="mt-4 w-full" onClick={submitGuess} disabled={!guess} arrow>
            Lock in my guess
          </Btn>
          <button
            type="button"
            onClick={() => setStage("handoff")}
            className="mt-4 w-full text-center text-[11px] text-ink/70 underline decoration-ink/15 underline-offset-4"
          >
            back to handoff
          </button>
        </FormPanel>
      </div>
    );
  }

  if (stage === "reveal" && last) {
    const v = verdict(last.diff);
    return (
      <div className="mx-auto max-w-lg">
        <div className="relative overflow-hidden rounded-[32px] border border-ink/12 bg-card/80 p-6 text-center sm:p-8">
          <div className="pointer-events-none absolute inset-x-0 -top-20 mx-auto size-56 rounded-full blur-3xl" style={{ backgroundColor: `${accent}22` }} />
          <div className="relative">
            <div className="text-5xl">{v.emoji}</div>
            <p className="mt-4 text-[11px] uppercase tracking-[0.24em] text-ink/65">the truth</p>
            <motion.p
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 180, damping: 14 }}
              className="display mt-1 text-6xl"
            >
              {real}
            </motion.p>
            <p className="mt-2 text-[13px] text-ink/70">
              They guessed <span className="text-ink">{last.value}</span>. {v.text}
            </p>
            <div className="mt-6 grid gap-2">
              <Btn variant="soft" onClick={() => { setGuess(""); setStage("handoff"); }}>
                Next friend
              </Btn>
              <Btn variant="accent" accent={accent} onClick={finish} arrow>
                Finish and make the card
              </Btn>
            </div>
            <p className="mt-3 text-[10.5px] text-ink/65">No spoilers. The next person gets the same blank slate.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <FormPanel accent={accent} title="Set up the age reveal" subtitle="Add a photo (optional), your name and the real answer. Then hand the phone around.">
      <div className="flex items-center gap-4">
        <div className="relative">
          {photo ? (
            <img src={photo} alt="" className="size-20 rounded-2xl border border-ink/12 object-cover" />
          ) : (
            <div className="grid size-20 place-items-center rounded-2xl border border-dashed border-ink/15 bg-ink/[0.03] text-2xl">🫣</div>
          )}
        </div>
        <div className="flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink/65">Photo</p>
          <p className="mt-1 text-[11px] leading-relaxed text-ink/70">Optional. Stays in this tab, never uploaded.</p>
          <div className="mt-2 flex gap-2">
            <Btn variant="soft" size="sm" onClick={() => fileRef.current?.click()}>
              {photo ? "Change" : "Upload"}
            </Btn>
            {photo && (
              <Btn variant="ghost" size="sm" onClick={() => setPhoto("")}>
                Remove
              </Btn>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => onFile(e.target.files?.[0])}
          />
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-[1.6fr_1fr]">
        <Field label="Your name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Aditi" maxLength={32} />
        <Field
          label="Real age"
          type="number"
          inputMode="numeric"
          min={10}
          max={99}
          value={age}
          onChange={(e) => setAge(e.target.value)}
          placeholder="e.g. 24"
        />
      </div>

      {error && <p className="mt-3 text-[11.5px] text-danger">{error}</p>}

      <Btn variant="accent" accent={accent} size="lg" className="mt-4 w-full" onClick={start} disabled={!valid} arrow>
        Start the guessing game
      </Btn>
      <p className="mt-2 text-center text-[11px] text-ink/70">Pass-the-phone mode · 1 device · no votes stored</p>
    </FormPanel>
  );
}
