export type QuizKind = "wkm" | "crush";

export type QuizQuestion = {
  q: string;
  o: [string, string, string, string];
  a: number; // index of the correct option
};

export type Quiz = {
  v: 1;
  k: QuizKind;
  n: string; // creator / subject name
  qs: QuizQuestion[];
};

function toBase64Url(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string): Uint8Array {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((value.length + 3) % 4);
  const bin = atob(padded);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

export function encodeQuiz(quiz: Quiz): string {
  const bytes = new TextEncoder().encode(JSON.stringify(quiz));
  return toBase64Url(bytes);
}

export function decodeQuiz(payload: string): Quiz | null {
  try {
    const bytes = fromBase64Url(payload);
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as Quiz;
    if (!parsed || parsed.v !== 1 || !Array.isArray(parsed.qs) || parsed.qs.length === 0) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function quizUrl(quiz: Quiz): string {
  const base = `${window.location.origin}/q/${encodeQuiz(quiz)}`;
  return base;
}
