import { useEffect } from "react";

type Meta = {
  title: string;
  description?: string;
};

function setTag(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

export function usePageMeta({ title, description }: Meta) {
  useEffect(() => {
    document.title = title;
    if (description) {
      setTag("name", "description", description);
      setTag("property", "og:description", description);
    }
    setTag("property", "og:title", title);
    const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = window.location.href.split("?")[0];
    return () => {
      document.title = "zaho.app — tiny apps. big feelings.";
    };
  }, [title, description]);
}
