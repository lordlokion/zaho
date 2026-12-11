const KEY = "streak:v1";
const listeners = new Set<() => void>();

export type Streak = { count: number; last: string };
let cache: Streak | null = null;

function todayKey(offset = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function read(): Streak {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(`zaho:${KEY}`);
    const parsed = raw ? (JSON.parse(raw) as Partial<Streak>) : null;
    cache =
      parsed && typeof parsed.count === "number" && typeof parsed.last === "string"
        ? { count: parsed.count, last: parsed.last }
        : { count: 0, last: "" };
  } catch {
    cache = { count: 0, last: "" };
  }
  return cache;
}

function write(next: Streak) {
  cache = next;
  try {
    window.localStorage.setItem(`zaho:${KEY}`, JSON.stringify(next));
  } catch {
    /* private mode: the streak simply resets next visit */
  }
  for (const listener of listeners) listener();
}

export function getStreak(): Streak {
  return read();
}

/** Called when a result is revealed. One bump per calendar day. */
export function bumpStreak(): Streak {
  const current = read();
  const today = todayKey();
  if (current.last === today) return current;

  const next = {
    count: current.last === todayKey(-1) ? current.count + 1 : 1,
    last: today,
  };
  write(next);
  return next;
}

export function subscribeStreak(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
