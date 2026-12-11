import { makeRng } from "@/lib/seed";

export type Option<T extends string> = { label: string; scores: Partial<Record<T, number>> };

export type Question<T extends string> = {
  q: string;
  hint?: string;
  options: Option<T>[];
};

/** Add up option weights, then pick a winner with a deterministic tie-break. */
export function tally<T extends string>(
  questions: Array<Question<T>>,
  answers: number[],
  tieSeed: string,
): { winner: T; scores: Record<string, number>; total: number } {
  const scores: Record<string, number> = {};
  questions.forEach((question, qi) => {
    const option = question.options[answers[qi]];
    if (!option) return;
    for (const [id, value] of Object.entries(option.scores) as Array<[string, number | undefined]>) {
      scores[id] = (scores[id] ?? 0) + (value ?? 0);
    }
  });

  const rng = makeRng(tieSeed);
  const entries = Object.entries(scores).sort((a, b) => b[1] - a[1] || rng() - 0.5);
  const winner = (entries[0]?.[0] ?? "") as T;
  const total = entries.reduce((sum, [, v]) => sum + v, 0) || 1;
  return { winner, scores, total };
}

export function pct(value: number, total: number): number {
  return Math.max(8, Math.min(99, Math.round((value / total) * 100)));
}
