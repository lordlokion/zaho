export type ShareOutcome =
  | "shared"
  | "shared-link"
  | "downloaded"
  | "cancelled"
  | "copied"
  | "unavailable";

export async function cardToBlob(node: HTMLElement, pixelRatio = 2, width = 1080, height = 1350): Promise<Blob> {
  await document.fonts.ready.catch(() => undefined);
  const { toBlob } = await import("html-to-image");
  const options = {
    pixelRatio,
    cacheBust: true,
    backgroundColor: "#fbf5e8",
    width,
    height,
    style: { transform: "none" },
  };
  let blob = await toBlob(node, options);
  // Safari occasionally drops fonts on the first paint. One retry fixes it.
  if (!blob) blob = await toBlob(node, options);
  if (!blob) throw new Error("Could not render the card.");
  return blob;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const el = document.createElement("textarea");
      el.value = text;
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      const ok = document.execCommand("copy");
      el.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

type ShareArgs = {
  blob: Blob;
  filename: string;
  text: string;
  url: string;
};

/**
 * Instagram-friendly share: on phones this opens the native share sheet with a
 * real PNG, so Instagram / WhatsApp / Stories are one tap away. If the browser
 * can only share links, it still opens the same app chooser without the image.
 * Desktop browsers without a share sheet get the Save and Link fallbacks.
 */
export async function shareImage({ blob, filename, text, url }: ShareArgs): Promise<ShareOutcome> {
  if (typeof navigator.share !== "function") return "unavailable";

  const file = new File([blob], filename, { type: "image/png" });
  const nav = navigator as Navigator & { canShare?: (data: ShareData) => boolean };
  let canShareFiles = true;
  try {
    canShareFiles = !nav.canShare || nav.canShare({ files: [file] });
  } catch {
    canShareFiles = false;
  }

  if (canShareFiles) {
    try {
      await navigator.share({ title: "zaho.app", files: [file], text });
      return "shared";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return "cancelled";
      // Some browsers accept canShare({ files }) but reject the actual share.
      // Fall through to the link-only share rather than showing "unavailable".
    }
  }

  try {
    await navigator.share({ title: "zaho.app", text, url });
    return "shared-link";
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") return "cancelled";
  }

  return "unavailable";
}

export async function shareLink(title: string, text: string, url: string): Promise<ShareOutcome> {
  if (typeof navigator.share === "function") {
    try {
      await navigator.share({ title, text, url });
      return "shared";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return "cancelled";
    }
  }
  const ok = await copyText(`${text} ${url}`);
  return ok ? "copied" : "cancelled";
}
