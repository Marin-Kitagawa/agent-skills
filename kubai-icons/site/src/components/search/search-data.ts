"use client";
// What the search window looks through: the icons of all three styles, and the docs in the page's
// language. Everything loads when the window opens, or a moment before.
import { useCallback, useEffect, useRef, useState } from "react";
import { savedStyle } from "@/components/browser/prefs";
import { indexDocs, nearest, searchDocs, wordsOf, type DocResult, type DocsIndex, type DocsText, type DocText } from "@/lib/docs-search";
import type { Locale } from "@/lib/i18n";
import { loadIndex, loadKeywords, prepare, searchObjects, type IconIndex, type IconMeta, type IconStyle, type KeywordIndex, type Searchable } from "@/lib/icons";
import { asset } from "@/lib/site";

const docsLoading = new Map<Locale, Promise<DocsIndex>>();
function loadDocs(locale: Locale) {
  let docs = docsLoading.get(locale);
  if (!docs) {
    docs = fetch(asset(`/search/${locale}.json`))
      .then((r) => {
        if (!r.ok) throw new Error(`search/${locale}.json: ${r.status}`);
        return r.json() as Promise<DocsText>;
      })
      .then(indexDocs)
      .catch((e) => { docsLoading.delete(locale); throw e; });
    docsLoading.set(locale, docs);
  }
  return docs;
}
// Icons can still be found by name and tag without the keywords.
const loadIcons = (locale: Locale) => Promise.all([loadIndex(), loadKeywords(locale).catch((): KeywordIndex => ({}))]);

const LISTS = { layered: "icons", duotone: "duotone", line: "line" } as const;
/** Each icon once, in the first of the styles that draws it: the one the visitor chose, then the others. */
export function eachIcon(index: Pick<IconIndex, "icons" | "duotone" | "line">, style: IconStyle): IconMeta[] {
  const all = new Map<string, IconMeta>();
  for (const s of new Set<IconStyle>([style, "layered", "line", "duotone"])) for (const icon of index[LISTS[s]]) if (!all.has(icon.name)) all.set(icon.name, icon);
  return [...all.values()];
}

/** The icons for a query, those whose name begins with it first, the shortest names ahead: arrow-down, then arrow-down-to-line, then a-arrow-down. */
function findIcons(icons: Searchable[], query: string): Searchable[] {
  const found = searchObjects(icons, query), start = query.trim().toLowerCase().replace(/\s+/g, "-");
  const [named, others] = [true, false].map((yes) => found.filter((i) => i.name.startsWith(start) === yes));
  return [...named.sort((a, b) => Number(b.name === start) - Number(a.name === start) || a.nameWords.length - b.nameWords.length), ...others];
}

/** The same, and a query that finds nothing is tried once more with its words as the icons spell them. */
export function searchIcons(icons: Searchable[], query: string, words: () => Map<string, number>): Searchable[] {
  const found = findIcons(icons, query);
  if (found.length) return found;
  const typed = query.trim().toLowerCase().split(/\s+/);
  const meant = typed.map((w) => nearest(words(), w)[0] ?? w);
  return meant.some((w, i) => w !== typed[i]) ? findIcons(icons, meant.join(" ")) : found;
}

type Data = {
  icons: Searchable[];
  keywords: KeywordIndex;
  /** The names of the icons that have a page of their own. */
  pages: Set<string>;
  iconWords: () => Map<string, number>;
  docs: DocsIndex;
};

/** The last data made, so a window opened again has its results from the first frame. */
let made: { key: string; data: Data } | null = null;
const keyOf = (locale: Locale, style: IconStyle) => `${locale}|${style}`;
const peekData = (locale: Locale, style: IconStyle) => (made?.key === keyOf(locale, style) ? made.data : null);

function makeData(locale: Locale, style: IconStyle, index: IconIndex, keywords: KeywordIndex, docs: DocsIndex): Data {
  const ready = peekData(locale, style);
  if (ready) return ready;
  const icons = prepare(eachIcon(index, style), keywords, locale);
  let words: Map<string, number> | null = null;
  const data: Data = {
    icons,
    keywords,
    docs,
    pages: new Set(index.icons.flatMap((i) => (i.base ? [] : [i.name]))),
    iconWords: () => (words ??= wordsOf(icons.flatMap((i) => [i.nameWords.join(" "), ...i.fields.flatMap((f) => f.phrases.map((p) => p.text))]))),
  };
  made = { key: keyOf(locale, style), data };
  return data;
}

/** Loads everything ahead of the window opening, and makes its data. */
export function preloadSearch(locale: Locale) {
  Promise.all([loadIcons(locale), loadDocs(locale)]).then(
    ([[index, keywords], docs]) => { makeData(locale, savedStyle(), index, keywords, docs); },
    () => { /* asked again by the window */ },
  );
}

/** How long the window (ui/dialog.tsx) and the drawer (ui/drawer.tsx) take to come in, and a few frames more. */
const OPENING = { window: 220, drawer: 380 };

/**
 * The data for the window that has just opened. Making it and drawing the results hold the page for long
 * enough to be seen, so unless it is there already, it waits until the window has come in.
 */
export function useSearchData(locale: Locale, style: IconStyle, drawer: boolean) {
  const [data, setData] = useState<Data | null>(() => peekData(locale, style));
  const [failed, setFailed] = useState(false);
  const opened = useRef(0);
  const load = useCallback(() => {
    let live = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    opened.current ||= performance.now();
    setFailed(false);
    const ready = peekData(locale, style);
    if (ready) { setData(ready); return; }
    Promise.all([loadIcons(locale), loadDocs(locale)]).then(([[index, keywords], docs]) => {
      const wait = opened.current + (drawer ? OPENING.drawer : OPENING.window) - performance.now();
      if (live) timer = setTimeout(() => setData(makeData(locale, style, index, keywords, docs)), Math.max(0, wait));
    }, () => { if (live) setFailed(true); });
    return () => { live = false; clearTimeout(timer); };
  }, [locale, style, drawer]);
  useEffect(load, [load]);
  return { data, failed, retry: load };
}

/**
 * The docs for a query. When the page's language has no full match, the English text is searched too,
 * as code and product terms may be known to the reader in English; `english` marks those results.
 */
export function useDocResults(docs: DocsIndex | undefined, query: string): (DocResult & { english?: boolean })[] {
  const own = docs && query ? searchDocs(docs, query) : [];
  const wantEnglish = Boolean(docs && docs.lang !== "en" && query && !own.some((r) => r.complete));
  const [english, setEnglish] = useState<DocsIndex | null>(null);
  useEffect(() => {
    if (!wantEnglish || english) return;
    let live = true;
    loadDocs("en").then((index) => { if (live) setEnglish(index); }, () => { /* the page's language alone */ });
    return () => { live = false; };
  }, [wantEnglish, english]);
  if (!wantEnglish || !english || !docs) return own;
  const pages = new Map(docs.docs.map(({ page }) => [page.href, page]));
  const more = searchDocs(english, query).flatMap((r) => {
    const page = pages.get(r.href);
    // Named as its page is in the reader's language, where the same section has the same place.
    return page && r.complete ? [{ ...r, title: [{ text: page.title }], group: page.group, heading: page.sections[r.section]?.h ?? "", english: true }] : [];
  });
  return more.length ? more : own;
}

/** A page as a result with nothing typed: its name and summary. */
export const plainDoc = (page: DocText): DocResult => ({ href: page.href, title: [{ text: page.title }], group: page.group, heading: "", section: 0, passage: [{ text: page.summary }], words: [], complete: true, score: 0 });
