/** Read/write app state in the URL so every result is a shareable link. */

export function readParams(keys: string[]): Record<string, string> | null {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  const out: Record<string, string> = {};
  for (const k of keys) {
    const v = params.get(k);
    if (!v || !v.trim()) return null;
    out[k] = v;
  }
  return out;
}

export function setParams(values: Record<string, string>) {
  if (typeof window === "undefined") return;
  const params = new URLSearchParams(window.location.search);
  for (const [k, v] of Object.entries(values)) params.set(k, v);
  const url = `${window.location.pathname}?${params.toString()}`;
  window.history.replaceState({}, "", url);
}

export function clearParams() {
  if (typeof window === "undefined") return;
  window.history.replaceState({}, "", window.location.pathname);
}

export function shareUrl(path?: string): string {
  if (typeof window === "undefined") return "https://zaho.app";
  return new URL(path ?? window.location.pathname, window.location.origin).toString();
}
