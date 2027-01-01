// Colours the short code samples that are put together in the browser, such as an icon's import
// line. Samples written in the docs are coloured while the pages are built (see highlight.ts);
// this covers only what these samples contain, with the same token classes, in a few lines of code.

const KEYWORDS = "import|from|const|let|export|default|return|new";
const TOKENS = new RegExp(
  [
    /("[^"]*"|'[^']*')/,
    // A tag's opening, with its name, and its closing bracket.
    /(<\/?)([A-Za-z][\w-]*)/,
    /(\/?>)/,
    // `name=` in a tag, `name:` in an object or a Swift or Go argument, with Vue's leading colon.
    /(:?[A-Za-z][\w-]*)(?==["{]|:\s)/,
    // With a bracket after it, it is a function, such as `Hsla::from(` in Rust.
    new RegExp(`(\\b(?:${KEYWORDS})\\b)(?!\\()`),
    /(\b[A-Za-z]\w*)(?=\()/,
    /(\b(?:0x[\dA-Fa-f]+|\d+(?:\.\d+)?|true|false)\b)/,
  ].map((r) => r.source).join("|"),
  "g",
);
/** The kind of each group above, in order. */
const KINDS = ["string", "punct", "tag", "punct", "attr", "keyword", "function", "constant"];

const escape = (s: string) => s.replace(/[&<>]/g, (c) => (c === "&" ? "&amp;" : c === "<" ? "&lt;" : "&gt;"));

/** The code as HTML for the inside of a <code> element, each coloured token in <span class="tk-<kind>">. */
export function highlightSnippet(code: string): string {
  let html = "", at = 0;
  for (const m of code.matchAll(TOKENS)) {
    html += escape(code.slice(at, m.index));
    KINDS.forEach((kind, i) => {
      const text = m[i + 1];
      if (text) html += `<span class="tk-${kind}">${escape(text)}</span>`;
    });
    at = m.index + m[0].length;
  }
  return html + escape(code.slice(at));
}
