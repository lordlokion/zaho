import { useState } from "react";
import { motion } from "motion/react";
import { Btn, Field, LinkBtn } from "@/components/ui";
import { Check, Copy, Instagram, LinkIcon, Whatsapp } from "@/components/icons";
import { encodeQuiz, quizUrl, type Quiz, type QuizKind, type QuizQuestion } from "@/lib/quiz";
import { copyText, shareLink } from "@/lib/share";
import { celebrate } from "@/lib/celebrate";

const starter: Record<QuizKind, QuizQuestion[]> = {
  wkm: [
    {
      q: "What's my comfort food?",
      o: ["Biryani", "Maggi at 1am", "Pizza", "Whatever's in the fridge"],
      a: 1,
    },
    {
      q: "What do I do when I'm stressed?",
      o: ["Clean the whole house", "Disappear for a day", "Text everyone", "Sleep it off"],
      a: 1,
    },
    {
      q: "Which one is a real story from my childhood?",
      o: ["The cycle incident", "The school play disaster", "The lost shoe", "All of them, unfortunately"],
      a: 3,
    },
  ],
  crush: [
    {
      q: "What's my crush's go-to order?",
      o: ["Iced coffee", "Biryani", "Something painfully spicy", "Whatever I'm having"],
      a: 0,
    },
    {
      q: "How did we meet?",
      o: ["School", "Work", "Online", "We haven't. Yet."],
      a: 2,
    },
    {
      q: "My crush's ideal weekend?",
      o: ["Netflix and nothing", "Gym, unfortunately", "A road trip", "Sleeping until 2pm"],
      a: 3,
    },
  ],
};

export function QuizBuilder({
  kind,
  accent,
  title,
  subtitle,
  cta,
}: {
  kind: QuizKind;
  accent: string;
  title: string;
  subtitle: string;
  cta: string;
}) {
  const [subject, setSubject] = useState("");
  const [questions, setQuestions] = useState<QuizQuestion[]>(() => starter[kind].map((q) => ({ ...q, o: [...q.o] as QuizQuestion["o"] })));
  const [generated, setGenerated] = useState<Quiz | null>(null);
  const [url, setUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const valid =
    subject.trim().length > 0 &&
    questions.length >= 2 &&
    questions.every((q) => q.q.trim() && q.o.every((o) => o.trim()));

  const updateQuestion = (index: number, patch: Partial<QuizQuestion>) => {
    setQuestions((prev) => prev.map((q, i) => (i === index ? { ...q, ...patch } : q)));
  };

  const updateOption = (qIndex: number, oIndex: number, value: string) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIndex) return q;
        const options = [...q.o] as QuizQuestion["o"];
        options[oIndex] = value;
        return { ...q, o: options };
      }),
    );
  };

  const addQuestion = () => {
    if (questions.length >= 6) return;
    setQuestions((prev) => [...prev, { q: "", o: ["", "", "", ""], a: 0 }]);
  };

  const removeQuestion = (index: number) => {
    if (questions.length <= 2) return;
    setQuestions((prev) => prev.filter((_, i) => i !== index));
  };

  const generate = () => {
    if (!valid) {
      setError("Fill in your name and every option. The quiz needs at least two questions.");
      return;
    }
    const quiz: Quiz = { v: 1, k: kind, n: subject.trim(), qs: questions };
    setGenerated(quiz);
    setUrl(quizUrl(quiz));
    setError("");
    celebrate([accent, "#f0abfc", "#fde68a", "#67e8f9"]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const copy = async () => {
    const ok = await copyText(url);
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2200);
  };

  const nativeShare = async () => {
    await shareLink(`A quiz about ${generated?.n}`, `Think you know ${generated?.n}? Take my quiz:`, url);
  };

  if (generated) {
    const encoded = encodeQuiz(generated);
    return (
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
        <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#12101a]/80 p-5 text-center sm:p-8">
          <div
            className="pointer-events-none absolute inset-x-0 -top-24 mx-auto size-64 rounded-full blur-3xl"
            style={{ backgroundColor: `${accent}33` }}
          />
          <div className="relative">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl" style={{ backgroundColor: `${accent}22`, color: accent }}>
              <LinkIcon className="size-6" />
            </span>
            <h2 className="display mt-4 text-2xl sm:text-3xl">Your quiz is live.</h2>
            <p className="mx-auto mt-2 max-w-sm text-[12.5px] leading-relaxed text-cream/45">
              Send this link to your group chat. Friends open it, answer {generated.qs.length} questions and get a
              score. No account, nothing stored.
            </p>

            <div className="mx-auto mt-5 flex max-w-md items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] p-1.5 pl-3">
              <span className="min-w-0 flex-1 truncate text-left text-[11.5px] text-cream/50">{url}</span>
              <Btn variant="soft" size="sm" onClick={copy} className="shrink-0">
                {copied ? <Check className="size-3.5 text-emerald-300" /> : <Copy className="size-3.5" />}
                {copied ? "Copied" : "Copy"}
              </Btn>
            </div>

            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Btn variant="accent" accent={accent} onClick={nativeShare}>
                <Instagram className="size-4" /> Share quiz
              </Btn>
              <Btn
                variant="soft"
                onClick={() =>
                  window.open(`https://wa.me/?text=${encodeURIComponent(`Think you know ${generated.n}? Take my quiz: ${url}`)}`, "_blank", "noopener,noreferrer")
                }
              >
                <Whatsapp className="size-4" /> WhatsApp
              </Btn>
              <LinkBtn to={`/q/${encoded}`} variant="ghost">
                Preview
              </LinkBtn>
            </div>
            <p className="mt-3 text-[10.5px] text-cream/25">
              The whole quiz lives inside the link. Nothing is stored on a server.
            </p>
          </div>
        </div>

        <div className="rounded-3xl border border-white/8 bg-white/[0.02] p-5">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/35">What your friends will see</p>
            <span className="text-[11px] text-cream/30">{generated.qs.length} questions</span>
          </div>
          <ul className="mt-3 space-y-2">
            {generated.qs.map((q, i) => (
              <li key={i} className="flex gap-3 rounded-xl border border-white/6 bg-white/[0.02] px-3 py-2.5 text-[12.5px] text-cream/60">
                <span className="font-mono text-[10px] text-cream/25">{String(i + 1).padStart(2, "0")}</span>
                {q.q}
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            <Btn variant="soft" size="sm" onClick={() => setGenerated(null)}>
              Edit quiz
            </Btn>
            <LinkBtn to={`/g/${kind === "wkm" ? "who-knows-me" : "crush-quiz"}`} variant="ghost" size="sm">
              Start over
            </LinkBtn>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-[28px] border border-white/10 bg-[#12101a]/70 p-5 backdrop-blur-xl sm:p-7">
        <div className="mb-5">
          <h2 className="display text-xl">{title}</h2>
          <p className="mt-1 text-[12px] leading-relaxed text-cream/40">{subtitle}</p>
        </div>

        <Field
          label={kind === "wkm" ? "Your name" : "Your name (the quiz is about your crush)"}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder={kind === "wkm" ? "e.g. Aditi" : "e.g. Aditi"}
          maxLength={32}
        />

        <div className="mt-5 space-y-3">
          {questions.map((question, qi) => (
            <div key={qi} className="rounded-2xl border border-white/8 bg-white/[0.025] p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cream/30">Question {qi + 1}</span>
                <button
                  type="button"
                  onClick={() => removeQuestion(qi)}
                  disabled={questions.length <= 2}
                  className="text-[10.5px] text-cream/30 transition hover:text-rose-300 disabled:opacity-20"
                >
                  remove
                </button>
              </div>
              <input
                value={question.q}
                onChange={(e) => updateQuestion(qi, { q: e.target.value })}
                placeholder="Ask something only people close to you would know"
                maxLength={90}
                className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 text-[13.5px] outline-none transition focus:border-white/30"
              />
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {question.o.map((option, oi) => {
                  const correct = question.a === oi;
                  return (
                    <div
                      key={oi}
                      className="flex items-center gap-2 rounded-xl border px-2.5 py-1.5 transition"
                      style={{
                        borderColor: correct ? accent : "#ffffff14",
                        backgroundColor: correct ? `${accent}18` : "transparent",
                      }}
                    >
                      <button
                        type="button"
                        aria-label={`Mark option ${oi + 1} as correct`}
                        onClick={() => updateQuestion(qi, { a: oi })}
                        className="grid size-5 shrink-0 place-items-center rounded-full border text-[9px]"
                        style={{ borderColor: correct ? accent : "#ffffff2e", backgroundColor: correct ? accent : "transparent", color: correct ? "#0a0810" : "#ffffff55" }}
                      >
                        {correct ? <Check className="size-3" /> : oi + 1}
                      </button>
                      <input
                        value={option}
                        onChange={(e) => updateOption(qi, oi, e.target.value)}
                        placeholder={`Option ${oi + 1}`}
                        maxLength={60}
                        className="h-8 min-w-0 flex-1 bg-transparent text-[12.5px] outline-none placeholder:text-cream/20"
                      />
                    </div>
                  );
                })}
              </div>
              <p className="mt-2 text-[10.5px] text-cream/25">Tap a circle to mark the correct answer.</p>
            </div>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Btn variant="soft" size="sm" onClick={addQuestion} disabled={questions.length >= 6}>
            + Add question
          </Btn>
          <span className="text-[10.5px] text-cream/25">{questions.length}/6 · at least 2</span>
        </div>

        {error && <p className="mt-3 text-[11.5px] text-rose-300/80">{error}</p>}

        <Btn variant="accent" accent={accent} size="lg" className="mt-5 w-full" onClick={generate} arrow>
          {cta}
        </Btn>
        <p className="mt-2 text-center text-[10.5px] text-cream/25">
          The link contains the quiz. No account, no database, no expiry.
        </p>
      </div>
    </div>
  );
}
