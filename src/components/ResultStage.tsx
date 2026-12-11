import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Btn, Notice } from "@/components/ui";
import { Download, Instagram, Share } from "@/components/icons";
import { CARD_HEIGHT, CARD_WIDTH, STORY_HEIGHT, STORY_WIDTH, StoryFrame } from "@/components/ShareCard";
import { cardToBlob, downloadBlob, shareImage } from "@/lib/share";
import { markPlayed } from "@/lib/played";
import { bumpStreak } from "@/lib/streak";
import { shareUrl } from "@/lib/url";
import type { ReactNode } from "react";

/**
 * Shows the result card scaled to fit, plus the whole sharing flow:
 * native share sheet (Instagram), PNG download, copy link, WhatsApp.
 */
export function ResultStage({
  card,
  caption,
  slug,
  accent,
  onAgain,
  header,
  children,
  restartLabel = "Start over",
}: {
  card: ReactNode;
  caption: string;
  slug: string;
  accent: string;
  onAgain: () => void;
  header?: ReactNode;
  children?: ReactNode;
  restartLabel?: string;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const shareBlobRef = useRef<Blob | null>(null);
  const [scale, setScale] = useState(0.32);
  const [format, setFormat] = useState<"feed" | "story">("feed");
  const [canNativeShare, setCanNativeShare] = useState<boolean | null>(null);
  const [busy, setBusy] = useState<"share" | "save" | "link" | null>(null);
  const [message, setMessage] = useState<{ text: string; good?: boolean } | null>(null);
  const canvasWidth = format === "story" ? STORY_WIDTH : CARD_WIDTH;
  const canvasHeight = format === "story" ? STORY_HEIGHT : CARD_HEIGHT;
  const formatLabel = format === "story" ? "9:16 story" : "4:5 feed";

  useLayoutEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const measure = () => setScale(Math.min(1, el.clientWidth / canvasWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [canvasWidth]);

  useEffect(() => {
    setCanNativeShare(typeof navigator.share === "function" && window.isSecureContext);
  }, []);

  useEffect(() => {
    markPlayed(slug);
    bumpStreak();
  }, [slug]);

  const href = shareUrl();
  const shareText = `${caption.trim().replace(/\.+$/, "")}\n\nTry yours → ${href}`;

  const makeBlob = useCallback(async (pixelRatio = 2) => {
    if (!cardRef.current) throw new Error("Card not ready");
    return cardToBlob(cardRef.current, pixelRatio, canvasWidth, canvasHeight);
  }, [canvasHeight, canvasWidth]);

  // Build the share image before the tap. Web Share requires a fresh user
  // gesture on mobile; awaiting a full-size SVG render first can lose it.
  // Delay a bit so the result can paint first on slower phones.
  useEffect(() => {
    shareBlobRef.current = null;
    if (typeof navigator.share !== "function" || !window.isSecureContext) return;
    let cancelled = false;
    const run = () => {
      makeBlob(1)
        .then((blob) => {
          if (!cancelled) shareBlobRef.current = blob;
        })
        .catch(() => undefined);
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(run, { timeout: 2500 });
      return () => {
        cancelled = true;
        w.cancelIdleCallback?.(id);
      };
    }
    const timer = window.setTimeout(run, 1500);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [makeBlob]);

  const handleShare = async () => {
    setMessage(null);
    // Most desktops have no share sheet: point at the visible options instead
    // of rendering a PNG they cannot send anywhere.
    if (typeof navigator.share !== "function" || !window.isSecureContext) {
      setMessage({
        text: window.isSecureContext
          ? "This browser has no phone share sheet. Open zaho.app on your phone to send the card to Instagram, WhatsApp or any app — or use Save image below."
          : "Native app sharing needs an HTTPS connection. Open zaho.app on your phone, or use Save image below.",
        good: true,
      });
      return;
    }
    setBusy("share");
    try {
      // Use the pre-rendered image so navigator.share still runs inside the
      // original tap. The first render is a fallback for very fast tappers.
      const blob = shareBlobRef.current ?? (await makeBlob(1));
      const outcome = await shareImage({
        blob,
        filename: `zaho-${slug}-${format}.png`,
        text: shareText,
        url: href,
      });
      if (outcome === "unavailable") {
        setMessage({
          text: "Your browser refused the share sheet. Save the image for Stories instead.",
          good: true,
        });
      } else if (outcome === "shared-link") {
        setMessage({
          text: "The app chooser opened with the link. Save the image too if you want to post it to Stories.",
          good: true,
        });
      } else if (outcome === "shared") {
        setMessage({ text: "Shared. The image and link are included.", good: true });
      }
    } catch {
      setMessage({ text: "Could not prepare the image. Try Save image instead." });
    } finally {
      setBusy(null);
    }
  };

  const handleSave = async () => {
    setBusy("save");
    setMessage(null);
    try {
      const blob = await makeBlob(2);
      downloadBlob(blob, `zaho-${slug}-${format}.png`);
      setMessage({ text: `Saved as a ${canvasWidth} × ${canvasHeight} ${formatLabel} PNG, ready to post.`, good: true });
    } catch {
      setMessage({ text: "Could not save the image. Try a different browser?" });
    } finally {
      setBusy(null);
    }
  };


  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
      {header}

      <div className="lg:grid lg:grid-cols-12 lg:items-start lg:gap-8">
        <div className="mx-auto w-full max-w-[560px] lg:col-span-7 lg:max-w-[380px]">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink/60">card preview</p>
            <div className="inline-flex rounded-full border border-ink/12 bg-card/60 p-1" role="group" aria-label="Card format">
              {(["feed", "story"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setFormat(value)}
                  aria-pressed={format === value}
                  className={`rounded-full px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] transition ${
                    format === value ? "bg-ink text-paper" : "text-ink/60 hover:text-ink"
                  }`}
                >
                  {value === "feed" ? "Feed 4:5" : "Story 9:16"}
                </button>
              ))}
            </div>
          </div>
          <div ref={frameRef} className="relative w-full">
            <div
              className="relative overflow-hidden rounded-3xl border border-ink/12 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)]"
              style={{ height: canvasHeight * scale, background: "var(--color-paper)" }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: canvasWidth,
                  transform: `scale(${scale})`,
                  transformOrigin: "top left",
                }}
              >
                <div ref={cardRef}>
                  {format === "story" ? (
                    <StoryFrame accent={accent} slug={slug}>
                      {card}
                    </StoryFrame>
                  ) : (
                    card
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-6 flex w-full max-w-[560px] flex-col gap-4 lg:col-span-5 lg:mt-0">
        <Btn variant="accent" size="lg" accent={accent} onClick={handleShare} disabled={busy !== null} className="w-full">
          <Share className="size-4" />
          {busy === "share" ? "Opening share sheet…" : "Share result"}
        </Btn>

        <div className="grid grid-cols-1 gap-2">
          <Btn
            variant="soft"
            size="lg"
            onClick={handleSave}
            disabled={busy !== null}
            aria-label="Save the result snapshot"
            className="w-full"
          >
            <Download className="size-4" />
            Save image
          </Btn>
        </div>

        {canNativeShare === false && (
          <p className="px-1 text-[10.5px] leading-relaxed text-ink/55">
            {window.isSecureContext
              ? "No app share sheet in this browser — use Save image below."
              : "App sharing needs HTTPS on this device. Use Save image below."}
          </p>
        )}

        <div className="flex items-center justify-between gap-3 px-1">
          <p className="inline-flex items-center gap-1.5 text-[11px] text-ink/65">
            <Instagram className="size-3.5" />
            story + feed ready
          </p>
          <button
            type="button"
            onClick={onAgain}
            className="text-[11px] font-medium text-ink/65 underline decoration-ink/25 underline-offset-4 transition hover:text-ink"
          >
            {restartLabel}
          </button>
        </div>

        {message && <Notice tone={message.good ? "good" : "neutral"}>{message.text}</Notice>}
        </div>
      </div>

      {children}
    </motion.div>
  );
}
