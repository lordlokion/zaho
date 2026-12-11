import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { CardKicker, CardStat, CardSticker, CardSub, CardTitle, ShareCard } from "@/components/ShareCard";
import { ResultStage } from "@/components/ResultStage";
import { Btn, Chip, Dots, EmojiTile, LinkBtn, cx } from "@/components/ui";
import { Check } from "@/components/icons";
import { decodeQuiz, type Quiz } from "@/lib/quiz";
import { usePageMeta } from "@/lib/meta";
import { celebrate } from "@/lib/celebrate";
import { markPlayed } from "@/lib/played";

const badges = [
  "certified best friend",
  "dangerously observant",
  "solid, not perfect",
  "knows the highlights",
  "knows them from a distance",
  "this was a test. you failed it beautifully.",
];

export function QuizPlayer() {
  const { payload = "" } = useParams();
  const quiz = useMemo(() => decodeQuiz(payload), [payload]);

  if (!quiz) return <BrokenQuiz />;
  return <Play quiz={quiz} />;
}

function Play({ quiz }: { quiz: Quiz }) {
  const accent = quiz.k === "wkm" ? "#38bdf8" : "#f472b6";
  const slug = quiz.k === "wkm" ? "who-knows-me" : "crush-quiz";
  const index = quiz.k === "wkm" ? 16 : 20;
  const title = quiz.k === "wkm" ? `${quiz.n}'s friendship test` : `How well do you know ${quiz.n}'s crush?`;

  usePageMeta({ title: `${title} — zaho.app`, description: `A ${quiz.qs.length}-question quiz made on zaho.app. No signup needed.` });

  const [stage, setStage] = useState<"intro" | "quiz" | "result">("intro");
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);

  const total = quiz.qs.length;
  const score = answers.reduce((sum, answer, i) => sum + (answer === quiz.qs[i]?.a ? 1 : 0), 0);

  const answer = (choice: number) => {
    const next = [...answers, choice];
    setAnswers(next);
    if (current + 1 >= total) {
      window.setTimeout(() => {
        setStage("result");
        celebrate([accent, "#f0abfc", "#fde68a", "#67e8f9"]);
        markPlayed(slug);
      }, 260);
    } else {
      window.setTimeout(() => setCurrent((c) => c + 1), 180);
    }
  };

  const replay = () => {
    setAnswers([]);
    setCurrent(0);
    setStage("quiz");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (stage === "intro") {
    return (
      <div className="mx-auto max-w-lg">
        <div className="relative overflow-hidden rounded-[32px] border border-white/10 bg-[#12101a]/80 p-6 text-center sm:p-8">
          <div className="pointer-events-none absolute inset-x-0 -top-24 mx-auto size-64 rounded-full blur-3xl" style={{ backgroundColor: `${accent}33` }} />
          <div className="relative">
            <EmojiTile emoji={quiz.k === "wkm" ? "🕵️" : "😳"} accent={accent} size="lg" />
            <Chip dot={accent} className="mt-4">
              a quiz by {quiz.n}
            </Chip>
            <h1 className="display mt-4 text-3xl sm:text-4xl">{title}</h1>
            <p className="mx-auto mt-3 max-w-sm text-[13px] leading-relaxed text-cream/50">
              {total} questions. No signup, no timer, no second chances. Your score is revealed at the end, along with
              proof of exactly where you went wrong.
            </p>
            <Btn variant="accent" accent={accent} size="lg" className="mt-6 w-full" arrow onClick={() => setStage("quiz")}>
              Start the quiz
            </Btn>
            <p className="mt-3 text-[10.5px] text-cream/25">Made with zaho.app · nothing is stored on a server</p>
          </div>
        </div>
        <CreateYours mini />
      </div>
    );
  }

  if (stage === "result") {
    const badge = badges[Math.min(badges.length - 1, Math.max(0, total - score))];
    const style = answers.slice(0, total);
    return (
      <div className="mx-auto max-w-lg">
        <ResultStage
          accent={accent}
          slug={slug}
          againLabel="Take it again"
          caption={`I scored ${score}/${total} on ${quiz.n}'s quiz on zaho.app ${badge}. Can you beat me?`}
          onAgain={replay}
          card={
            <ShareCard accent={accent} emoji={quiz.k === "wkm" ? "🕵️" : "😳"} index={index} slug={slug}>
              <CardKicker accent={accent}>{quiz.k === "wkm" ? "friendship quiz" : "crush quiz"}</CardKicker>
              <CardStat value={score} suffix={`/${total}`} accent={accent} />
              <CardTitle size={54}>{badge}</CardTitle>
              <CardSub>{quiz.k === "wkm" ? `${quiz.n}'s group chat test` : `On ${quiz.n}'s crush`}</CardSub>
              <CardSticker accent={accent}>{Math.round((score / total) * 100)}% accurate</CardSticker>
            </ShareCard>
          }
        >
          <div className="mt-8 rounded-3xl border border-white/8 bg-white/[0.02] p-5">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/35">The answers</p>
              <span className="text-[11px] text-cream/30">
                {score} of {total} correct
              </span>
            </div>
            <ul className="mt-3 space-y-3">
              {quiz.qs.map((question, qi) => {
                const chosen = style[qi];
                const right = question.a === chosen;
                return (
                  <li key={qi} className="rounded-2xl border border-white/8 bg-white/[0.02] p-3">
                    <p className="text-[12px] font-medium text-cream/70">
                      {qi + 1}. {question.q}
                    </p>
                    <p className="mt-1.5 flex items-start gap-1.5 text-[11.5px]">
                      <span className={right ? "text-emerald-400" : "text-rose-400"}>{right ? <Check className="mt-0.5 size-3.5" /> : "✕"}</span>
                      <span className={right ? "text-emerald-200/70" : "text-rose-200/70"}>{question.o[chosen] ?? "Skipped"}</span>
                    </p>
                    {!right && <p className="mt-1 pl-5 text-[11px] text-cream/35">Correct: {question.o[question.a]}</p>}
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 flex flex-wrap gap-2">
              <Btn variant="soft" size="sm" onClick={() => navigator.clipboard?.writeText(window.location.href)}>
                Copy quiz link
              </Btn>
              <Link to={`/g/${slug}`} className="inline-flex h-9 items-center rounded-full px-4 text-[13px] text-cream/50 transition hover:bg-white/5 hover:text-cream">
                Make my own quiz →
              </Link>
            </div>
          </div>
        </ResultStage>
        <CreateYours />
      </div>
    );
  }

  const question = quiz.qs[current];
  return (
    <div className="mx-auto max-w-lg">
      <div className="mb-6 text-center">
        <Chip dot={accent}>question {current + 1} of {total}</Chip>
        <h1 className="display mt-3 text-2xl sm:text-3xl">{title}</h1>
      </div>
      <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#12101a]/80 p-5 sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full blur-3xl" style={{ backgroundColor: `${accent}22` }} />
        <div className="relative">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-cream/35">no pressure</p>
            <Dots count={total} active={current} accent={accent} />
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              <h2 className="display mt-5 text-2xl">{question.q}</h2>
              <div className="mt-5 grid gap-2">
                {question.o.map((option, oi) => (
                  <button
                    key={oi}
                    type="button"
                    onClick={() => answer(oi)}
                    className={cx(
                      "flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-left text-[13.5px] transition hover:border-white/25 hover:bg-white/[0.08]",
                    )}
                  >
                    <span className="grid size-6 shrink-0 place-items-center rounded-md border border-white/10 text-[10px] text-cream/40">
                      {String.fromCharCode(65 + oi)}
                    </span>
                    {option}
                  </button>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <p className="mt-4 text-center text-[11px] text-cream/30">
        Made with zaho.app · {quiz.n} will see your score. Allegedly.
      </p>
    </div>
  );
}

function CreateYours({ mini }: { mini?: boolean }) {
  if (mini) {
    return (
      <p className="mt-4 text-center text-[11px] text-cream/30">
        Want your own? <Link to="/g/who-knows-me" className="text-cream/60 underline underline-offset-4">Build a quiz in 60 seconds</Link>
      </p>
    );
  }
  return (
    <div className="mt-10 rounded-3xl border border-white/8 bg-white/[0.02] p-5 text-center">
      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/35">Your turn</p>
      <h2 className="display mt-2 text-xl">Make a quiz about yourself</h2>
      <p className="mx-auto mt-1.5 max-w-xs text-[12px] leading-relaxed text-cream/40">
        Three questions is all it takes to find out who actually pays attention.
      </p>
      <div className="mt-4 flex justify-center gap-2">
        <LinkBtn to="/g/who-knows-me" variant="soft" size="sm">
          Who knows me better
        </LinkBtn>
        <LinkBtn to="/g/crush-quiz" variant="ghost" size="sm">
          Crush quiz
        </LinkBtn>
      </div>
    </div>
  );
}

function BrokenQuiz() {
  return (
    <div className="mx-auto max-w-lg text-center">
      <Chip className="mb-5">link incomplete</Chip>
      <h1 className="display text-3xl sm:text-4xl">This quiz got cut off.</h1>
      <p className="mx-auto mt-3 max-w-sm text-[13px] leading-relaxed text-cream/50">
        The whole quiz lives inside the link, so a shortened or copied-badly URL breaks it. Ask for the link again, or
        make a fresh one.
      </p>
      <div className="mt-6 flex justify-center gap-2">
        <LinkBtn to="/g/who-knows-me" variant="primary" size="md" arrow>
          Build a quiz
        </LinkBtn>
        <LinkBtn to="/" variant="soft" size="md">
          All apps
        </LinkBtn>
      </div>
    </div>
  );
}
