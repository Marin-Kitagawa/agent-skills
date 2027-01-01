// A docs page as plain text for the site's search, read from the page's React elements while the
// site is built. The text is cut at each <h2>, so a result can lead to the part it was found in.
import { Fragment, isValidElement, type ReactElement, type ReactNode } from "react";
import { Code, Title } from "@/components/docs/prose";
import { Faq } from "@/learn/faq";

/** The text under a heading. The first section of a page is what comes before its first <h2>. */
export type DocSection = { h: string; text: string; code: string };
export type DocOutline = { lead: string; sections: DocSection[] };

type El = ReactElement<{ children?: ReactNode; lead?: ReactNode; heading?: string; items?: { q: string; a: string }[]; code?: string }>;

/** Elements that sit inside a line of text. The end of any other is a break between words. */
const INLINE = new Set<unknown>(["a", "code", "strong", "em", "b", "i", "kbd", "span", "time", Fragment]);
const tidy = (text: string) => text.replace(/\s+/g, " ").trim();
/** Answers mark code with backticks. */
const plain = (text: string) => text.replace(/`/g, "");
/** A component with text of its own, such as a link, against one that only draws something. */
const isText = (el: El) => typeof el.type === "string" || el.type === Fragment || el.props.children !== undefined;

function inline(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(inline).join("");
  if (!isValidElement(node)) return "";
  const el = node as El;
  return isText(el) ? inline(el.props.children) : "";
}

export function docOutline(page: ReactNode): DocOutline {
  let lead = "";
  const sections: DocSection[] = [{ h: "", text: "", code: "" }];
  const now = () => sections[sections.length - 1];
  const visit = (node: ReactNode) => {
    if (typeof node === "string" || typeof node === "number") { now().text += node; return; }
    if (Array.isArray(node)) { node.forEach(visit); return; }
    if (!isValidElement(node)) return;
    const el = node as El;
    if (el.type === Title) lead = tidy(inline(el.props.lead));
    else if (el.type === "h2") sections.push({ h: tidy(inline(el.props.children)), text: "", code: "" });
    else if (el.type === Code) now().code += `${el.props.code} `;
    else if (el.type === Faq) {
      sections.push({ h: el.props.heading ?? "", text: (el.props.items ?? []).map(({ q, a }) => `${plain(q)} ${plain(a)}`).join(" "), code: "" });
    } else if (isText(el)) {
      visit(el.props.children);
      if (!INLINE.has(el.type) && typeof el.type === "string") now().text += " ";
    }
  };
  visit(page);
  return { lead, sections: sections.map(({ h, text, code }) => ({ h, text: tidy(text), code: tidy(code) })) };
}
