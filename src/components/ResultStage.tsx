import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Btn, Notice } from "@/components/ui";
import { ArrowRight, Check, Download, Facebook, Instagram, LinkIcon, Share, Whatsapp } from "@/components/icons";
import { CARD_HEIGHT, CARD_WIDTH } from "@/components/ShareCard";
import { cardToBlob, copyText, downloadBlob, shareImage } from "@/lib/share";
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
  againLabel = "Try yours",
}: {
  card: ReactNode;
  caption: string;
  slug: string;
  accent: string;
  onAgain: () => void;
  header?: ReactNode;
  children?: ReactNode;
  againLabel?: string;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.32);
  const [busy, setBusy] = useState<"share" | "save" | "link" | null>(null);
  const [message, setMessage] = useState<{ text: string; good?: boolean } | null>(null);

  useLayoutEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const measure = () => setScale(Math.min(1, el.clientWidth / CARD_WIDTH));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    markPlayed(slug);
    bumpStreak();
  }, [slug]);

  const href = shareUrl();
  const shareText = `${caption}\n\nTry yours → ${href}`;

  const makeBlob = useCallback(async () => {
    if (!cardRef.current) throw new Error("Card not ready");
    return cardToBlob(cardRef.current);
  }, []);

  const handleShare = async () => {
    setMessage(null);
    // Most desktops have no share sheet: point at the visible options instead
    // of rendering a PNG they cannot send anywhere.
    if (typeof navigator.share !== "function") {
      setMessage({
        text: "No share sheet in this browser. Use Facebook, Link, or Save below — all three carry the “Try yours” link.",
        good: true,
      });
      return;
    }
    setBusy("share");
    try {
      const blob = await makeBlob();
      const outcome = await shareImage({
        blob,
        filename: `zaho-${slug}.png`,
        text: shareText,
        url: href,
      });
      if (outcome === "unavailable") {
        setMessage({
          text: "No share sheet in this browser. Save the snapshot or copy the link below — both carry the “Try yours” link.",
          good: true,
        });
      } else if (outcome === "shared-link") {
        setMessage({
          text: "Link shared. Save the snapshot too if the app didn't accept the image.",
          good: true,
        });
      } else if (outcome === "shared") {
        setMessage({ text: "Shared. The card and caption both say “Try yours”.", good: true });
      }
    } catch {
      setMessage({ text: "Could not prepare the image. Use Save image or copy the link instead." });
    } finally {
      setBusy(null);
    }
  };

  const handleSave = async () => {
    setBusy("save");
    setMessage(null);
    try {
      const blob = await makeBlob();
      downloadBlob(blob, `zaho-${slug}.png`);
      setMessage({ text: "Saved as a 1080 × 1350 PNG, ready for stories and posts.", good: true });
    } catch {
      setMessage({ text: "Could not save the image. Try a different browser?" });
    } finally {
      setBusy(null);
    }
  };

  const handleCopy = async () => {
    setBusy("link");
    setMessage(null);
    const ok = await copyText(shareText.replace(/\n\n/g, "\n"));
    setMessage({
      text: ok
        ? "Copied with the result link and “Try yours”. Paste it anywhere."
        : "Copy failed — long-press the address bar instead.",
    });
    setBusy(null);
  };

  const handleFacebook = () => {
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(href)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  const handleWhatsapp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
      {header}

      <div className="lg:grid lg:grid-cols-12 lg:items-start lg:gap-8">
        <div ref={frameRef} className="relative mx-auto w-full max-w-[560px] lg:col-span-7 lg:max-w-[380px]">
          <div
            className="relative overflow-hidden rounded-3xl border border-ink/12 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)]"
            style={{ height: CARD_HEIGHT * scale, background: "var(--color-paper)" }}
          >
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: CARD_WIDTH,
                transform: `scale(${scale})`,
                transformOrigin: "top left",
              }}
            >
              <div ref={cardRef}>{card}</div>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-6 flex w-full max-w-[560px] flex-col gap-4 lg:col-span-5 lg:mt-0">
        <Btn variant="accent" size="lg" accent={accent} onClick={handleShare} disabled={busy !== null} className="w-full">
          <Share className="size-4" />
          {busy === "share" ? "Preparing snapshot…" : "Share result"}
        </Btn>

        <div className="grid grid-cols-4 gap-2 sm:gap-4 lg:grid-cols-2">
          <Btn
            variant="soft"
            size="lg"
            onClick={handleSave}
            disabled={busy !== null}
            aria-label="Save the result snapshot"
            className="flex-col gap-0.5 px-2"
          >
            <Download className="size-4" />
            <span className="text-[10px] font-medium tracking-wide text-ink/65">Save</span>
          </Btn>
          <Btn
            variant="soft"
            size="lg"
            onClick={handleCopy}
            disabled={busy !== null}
            aria-label="Copy result link"
            className="flex-col gap-0.5 px-2"
          >
            {message?.good && busy === null ? <Check className="size-4 text-success" /> : <LinkIcon className="size-4" />}
            <span className="text-[10px] font-medium tracking-wide text-ink/65">Link</span>
          </Btn>
          <Btn
            variant="soft"
            size="lg"
            onClick={handleFacebook}
            disabled={busy !== null}
            aria-label="Share on Facebook"
            className="flex-col gap-0.5 px-2"
          >
            <Facebook className="size-4" />
            <span className="text-[10px] font-medium tracking-wide text-ink/65">Facebook</span>
          </Btn>
          <Btn
            variant="soft"
            size="lg"
            onClick={handleWhatsapp}
            disabled={busy !== null}
            aria-label="Share on WhatsApp"
            className="flex-col gap-0.5 px-2"
          >
            <Whatsapp className="size-4" />
            <span className="text-[10px] font-medium tracking-wide text-ink/65">WhatsApp</span>
          </Btn>
        </div>

        <button
          type="button"
          onClick={onAgain}
          className="group flex w-full items-center justify-between gap-3 rounded-2xl border px-6 py-4 text-left transition hover:bg-ink/[0.05]"
          style={{ borderColor: `${accent}55`, background: `${accent}10` }}
        >
          <span className="min-w-0">
            <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/70">
              make your own card
            </span>
            <span className="display block truncate text-xl" style={{ color: accent }}>
              {againLabel} →
            </span>
          </span>
          <ArrowRight className="size-5 shrink-0 transition group-hover:translate-x-0.5" style={{ color: accent }} />
        </button>

        <div className="flex items-center justify-between gap-3 px-1">
          <p className="inline-flex items-center gap-1.5 text-[11px] text-ink/65">
            <Instagram className="size-3.5" />
            story + feed ready
          </p>
          <p className="text-[11px] text-ink/65">caption + “Try yours” link</p>
        </div>

        {message && <Notice tone={message.good ? "good" : "neutral"}>{message.text}</Notice>}
        </div>
      </div>

      {children}
    </motion.div>
  );
}
