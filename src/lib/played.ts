const PREFIX = "zaho:";

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(PREFIX + key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    window.localStorage.setItem(PREFIX + key, value);
  } catch {
    /* private mode, whatever */
  }
}

/* ---------- played apps (progress, no accounts) ---------- */

const PLAYED_KEY = "played:v1";
let playedCache: string[] | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

export function getPlayed(): string[] {
  if (playedCache) return playedCache;
  try {
    playedCache = JSON.parse(read(PLAYED_KEY) ?? "[]") as string[];
    if (!Array.isArray(playedCache)) playedCache = [];
  } catch {
    playedCache = [];
  }
  return playedCache;
}

export function markPlayed(slug: string) {
  const played = getPlayed();
  if (played.includes(slug)) return;
  playedCache = [...played, slug];
  write(PLAYED_KEY, JSON.stringify(playedCache));
  emit();
}

export function subscribePlayed(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/* ---------- last used names, so repeat visits feel personal ---------- */

export function rememberValue(key: string, value: string) {
  if (!value.trim()) return;
  write(`last:${key}`, value.trim());
}

export function recallValue(key: string): string {
  return read(`last:${key}`) ?? "";
}
