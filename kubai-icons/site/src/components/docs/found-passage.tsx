"use client";
// Opening a docs page from the site's search leads to the passage that matched: the page scrolls to
// it and lights it up for a moment.
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { fold } from "@/lib/docs-search";

/** `heading`: the <h2> the passage is under, or nothing for the page's opening. `words`: the matched words in it. */
type Passage = { path: string; heading: string; words: string[] };

let wanted: Passage | null = null;
const listeners = new Set<() => void>();
/** Asks for a passage, on this page or on the one about to open. */
export const showPassage = (passage: Passage) => { wanted = passage; listeners.forEach((listener) => listener()); };

const norm = (path: string) => path.replace(/\/$/, "");
const textOf = (el: Element) => (el.textContent ?? "").replace(/\s+/g, " ").trim();

function locate({ heading, words }: Passage) {
  const blocks = [...document.querySelectorAll<HTMLElement>("#docs-content article :is(h2, h3, p, li, tr, pre)")];
  const from = heading ? blocks.findIndex((b) => b.tagName === "H2" && textOf(b) === heading) : 0;
  if (from < 0) return undefined;
  const after = blocks.findIndex((b, i) => i > from && b.tagName === "H2");
  const under = blocks.slice(heading ? from + 1 : 0, after < 0 ? undefined : after);
  const asked = [...new Set(words.map(fold))];
  const has = (b: Element, word: string) => fold(b.textContent ?? "").includes(word);
  return under.find((b) => asked.length > 0 && asked.every((w) => has(b, w))) ?? under.find((b) => asked.some((w) => has(b, w))) ?? (heading ? blocks[from] : undefined);
}

export function FoundPassage() {
  const path = usePathname() ?? "/";
  useEffect(() => {
    let frame = 0;
    const show = () => {
      if (!wanted || norm(wanted.path) !== norm(path)) return;
      cancelAnimationFrame(frame);
      // A frame later the router has put the new page at its top.
      frame = requestAnimationFrame(() => {
        const block = wanted && locate(wanted);
        wanted = null;
        if (!block) return;
        block.scrollIntoView({ block: "center", behavior: "instant" });
        block.setAttribute("data-found", "");
        block.addEventListener("animationend", () => block.removeAttribute("data-found"), { once: true });
      });
    };
    show();
    listeners.add(show);
    return () => { cancelAnimationFrame(frame); listeners.delete(show); };
  }, [path]);
  return null;
}
