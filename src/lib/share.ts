import { toBlob } from "html-to-image";

export type ShareOutcome =
  | "shared"
  | "shared-link"
  | "downloaded"
  | "cancelled"
  | "copied"
  | "unavailable";

export async function cardToBlob(node: HTMLElement): Promise<Blob> {
  await document.fonts.ready.catch(() => undefined);
  const options = {
    pixelRatio: 2,
    cacheBust: true,
    backgroundColor: "#07060a",
    width: 1080,
    height: 1350,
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
 * real PNG, so "Instagram → Story" is one tap away. Desktop falls back to a
 * download (Instagram's web uploader does not accept share sheets).
 */
export async function shareImage({ blob, filename, text, url }: ShareArgs): Promise<ShareOutcome> {
  const file = new File([blob], filename, { type: "image/png" });
  const nav = navigator as Navigator & { canShare?: (data: ShareData) => boolean };

  if (typeof navigator.share === "function" && nav.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text, url });
      return "shared";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return "cancelled";
    }
  }

  if (typeof navigator.share === "function" && !nav.canShare) {
    try {
      await navigator.share({ title: "zaho.app", text: `${text} ${url}` });
      return "shared-link";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return "cancelled";
    }
  }

  // No share sheet (most desktops): let the person choose save or copy below
  // instead of silently downloading a file they did not ask for.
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
