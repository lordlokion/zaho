import { useCallback, useEffect, useRef, useState } from "react";

export type Phase = "form" | "loading" | "result";

/** Tiny state machine for "fill form → fake scan → reveal result".
 *  Pass "result" when the page mounted from a shared result link so the
 *  recipient lands straight on the card instead of the empty form. */
export function useFlow(initial: Phase = "form") {
  const [phase, setPhase] = useState<Phase>(initial);
  const timer = useRef<number | null>(null);

  const reveal = useCallback((after: () => void, delay = 1400) => {
    setPhase("loading");
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      after();
      setPhase("result");
    }, delay);
  }, []);

  const reset = useCallback(() => {
    if (timer.current) window.clearTimeout(timer.current);
    setPhase("form");
  }, []);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  return { phase, reveal, reset };
}

/** Smooth number count-up used on result screens. */
export function useCountUp(target: number, duration = 1100) {
  const [value, setValue] = useState(0);
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    if (reduced) {
      setValue(target);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(target * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, reduced]);

  return value;
}

/** Mount-only URL params, for reproducible share links.
 *  Required keys must all exist; optional keys are included when present, so
 *  old share links (names only) still open a result with sensible defaults. */
export function useMountParams(keys: string[], optionalKeys: string[] = []) {
  const [params] = useState(() => {
    if (typeof window === "undefined") return null;
    const p = new URLSearchParams(window.location.search);
    const out: Record<string, string> = {};
    for (const k of keys) {
      const v = p.get(k);
      if (!v?.trim()) return null;
      out[k] = v;
    }
    for (const k of optionalKeys) {
      const v = p.get(k);
      if (v?.trim()) out[k] = v;
    }
    return out;
  });
  return params;
}
