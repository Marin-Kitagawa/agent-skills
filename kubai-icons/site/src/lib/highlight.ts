// Syntax highlighting for code samples, run on the server while pages are built, so pages ship
// coloured HTML and no highlighter in the browser. Each token gets a short class name for its
// kind; the colours are CSS variables in globals.css, which switch with the light and dark theme.
import { createHighlighter, type BundledLanguage, type Highlighter, type ThemeRegistration } from "shiki";

/** Every language the site's code samples are written in. Anything else, such as "text", stays plain. */
const LANGS = ["astro", "bash", "css", "dart", "go", "html", "js", "json", "rust", "svelte", "swift", "ts", "tsx", "vue"] as const satisfies BundledLanguage[];
type Lang = (typeof LANGS)[number];

// TextMate scopes, grouped into the few kinds the site colours. A token takes the kind of its most
// specific matching scope; anything unmatched keeps the text colour.
const KINDS: Record<string, string[]> = {
  // Shell arguments are tagged as strings; they read better in the text colour.
  text: ["string.unquoted.argument"],
  comment: ["comment", "punctuation.definition.comment"],
  keyword: ["keyword", "storage.type", "storage.modifier", "keyword.operator.new", "keyword.operator.expression", "keyword.control", "variable.language.this"],
  punct: ["keyword.operator", "punctuation.definition.tag", "punctuation.separator", "punctuation.terminator", "meta.brace", "punctuation.definition.block", "punctuation.definition.parameters", "storage.type.function.arrow"],
  string: ["string", "punctuation.definition.string", "markup.inline.raw"],
  constant: ["constant", "support.constant", "variable.other.enummember", "constant.other.option", "keyword.other.unit"],
  function: ["entity.name.function", "support.function", "meta.function-call entity.name.function", "entity.name.command", "support.function.builtin"],
  tag: ["entity.name.tag", "support.class.component", "entity.name.type", "entity.name.class", "support.type", "support.class", "entity.other.inherited-class"],
  attr: ["entity.other.attribute-name", "support.type.property-name", "meta.object-literal.key", "variable.parameter"],
};

const theme: ThemeRegistration = {
  name: "kubai",
  type: "light",
  colors: { "editor.foreground": "var(--code-text)", "editor.background": "transparent" },
  tokenColors: Object.entries(KINDS).map(([kind, scope]) => ({ scope, settings: { foreground: `var(--code-${kind})` } })),
};
const KIND = /^var\(--code-([a-z]+)\)$/;

let highlighter: Promise<Highlighter> | undefined;
const load = () => (highlighter ??= createHighlighter({ themes: [theme], langs: [...LANGS] }));

const escape = (s: string) => s.replace(/[&<>]/g, (c) => (c === "&" ? "&amp;" : c === "<" ? "&lt;" : "&gt;"));
const isLang = (lang: string | undefined): lang is Lang => (LANGS as readonly string[]).includes(lang ?? "");

/**
 * The code as HTML for the inside of a <code> element, each coloured token wrapped in
 * <span class="tk-<kind>">. Null for a language that is not highlighted.
 */
export async function highlight(code: string, lang: string | undefined): Promise<string | null> {
  if (!isLang(lang)) return null;
  const { tokens } = (await load()).codeToTokens(code, { lang, theme: theme.name! });
  return tokens
    .map((line) => {
      let html = "";
      let open: string | null = null;
      for (const token of line) {
        const kind = KIND.exec(token.color ?? "")?.[1];
        // Whitespace joins the span it sits in, so neighbouring tokens of one kind share a span.
        const next: string | null = /^\s*$/.test(token.content) ? open : kind && kind !== "text" ? kind : null;
        if (next !== open) {
          if (open) html += "</span>";
          if (next) html += `<span class="tk-${next}">`;
          open = next;
        }
        html += escape(token.content);
      }
      return open ? `${html}</span>` : html;
    })
    .join("\n");
}
