import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Btn, Notice, cx } from "@/components/ui";
import { Check, Download, Instagram, LinkIcon, Share, Whatsapp } from "@/components/icons";
import { CARD_HEIGHT, CARD_WIDTH } from "@/components/ShareCard";
import { cardToBlob, copyText, downloadBlob, shareImage } from "@/lib/share";
import { markPlayed } from "@/lib/played";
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
  againLabel = "Try different names",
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
  }, [slug]);

  const href = shareUrl();

  const makeBlob = useCallback(async () => {
    if (!cardRef.current) throw new Error("Card not ready");
    return cardToBlob(cardRef.current);
  }, []);

  const handleShare = async () => {
    setBusy("share");
    setMessage(null);
    try {
      const blob = await makeBlob();
      const outcome = await shareImage({
        blob,
        filename: `zaho-${slug}.png`,
        text: caption,
        url: href,
      });
      if (outcome === "downloaded") {
        setMessage({
          text: "Image saved — open Instagram → Story → add from gallery. On a phone, this button opens the share sheet directly.",
          good: true,
        });
      } else if (outcome === "shared") {
        setMessage({ text: "Shared. Go make it everyone's problem.", good: true });
      }
    } catch {
      setMessage({ text: "Could not prepare the image. Try the save button instead." });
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
    const ok = await copyText(href);
    setMessage({ text: ok ? "Link copied. Send it to the person who needs to see this." : "Copy failed — long-press the address bar instead." });
    setBusy(null);
  };

  const handleWhatsapp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(`${caption}\n${href}`)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
      {header}

      <div ref={frameRef} className="relative">
        <div
          className="relative overflow-hidden rounded-[26px] border border-white/10 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)]"
          style={{ height: CARD_HEIGHT * scale, background: "#0a0810" }}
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

      <div className="mt-5 flex flex-col gap-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1.4fr_1fr]">
          <Btn variant="accent" size="lg" accent={accent} onClick={handleShare} disabled={busy !== null} className="w-full">
            <Share className="size-4" />
            {busy === "share" ? "Rendering…" : "Share to Instagram"}
          </Btn>
          <div className="grid grid-cols-3 gap-3">
            <Btn
              variant="soft"
              size="lg"
              onClick={handleSave}
              disabled={busy !== null}
              aria-label="Save image"
              className="flex-col gap-0.5"
            >
              <Download className="size-4" />
              <span className="text-[10px] font-medium tracking-wide text-cream/55">Save</span>
            </Btn>
            <Btn
              variant="soft"
              size="lg"
              onClick={handleCopy}
              disabled={busy !== null}
              aria-label="Copy link"
              className="flex-col gap-0.5"
            >
              {message?.good && busy === null ? <Check className="size-4 text-emerald-300" /> : <LinkIcon className="size-4" />}
              <span className="text-[10px] font-medium tracking-wide text-cream/55">Link</span>
            </Btn>
            <Btn
              variant="soft"
              size="lg"
              onClick={handleWhatsapp}
              disabled={busy !== null}
              aria-label="Share on WhatsApp"
              className="flex-col gap-0.5"
            >
              <Whatsapp className="size-4" />
              <span className="text-[10px] font-medium tracking-wide text-cream/55">WhatsApp</span>
            </Btn>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 px-1">
          <p className="inline-flex items-center gap-1.5 text-[11px] text-cream/35">
            <Instagram className="size-3.5" />
            1080 × 1350 · story + feed ready
          </p>
          <button
            type="button"
            onClick={onAgain}
            className={cx("text-[12px] font-medium text-cream/50 underline decoration-white/20 underline-offset-4 transition hover:text-cream")}
          >
            {againLabel}
          </button>
        </div>

        {message && <Notice tone={message.good ? "good" : "neutral"}>{message.text}</Notice>}
      </div>

      {children}
    </motion.div>
  );
}
