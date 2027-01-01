// The search through the docs' text. No DOM and no dependencies. The text comes from
// /search/<language>.json (app/search/[file]/route.ts). How a query is matched:
//
// - Text is compared folded: full-width letters become ordinary ones, everything is lower case,
//   and Latin, Greek and Cyrillic letters lose their accents, so "icone" finds "icône".
// - A word matches the start of a word, so results come while it is still being typed; a whole
//   word scores higher and the inside of a longer one lower. A word that is not there at all
//   finds the words one or two letters away ("anmation").
// - Chinese and Japanese have no spaces: a run of characters matches anywhere, and a long one
//   that is not there as a whole is cut into words that must all be there.
// - Results that match every word of the query come before those that match some.
// - A title counts more than a heading, a summary, the text and the code, in that order.
// - Each result carries the passage that matched best, with the matched parts marked.

export type DocText = { href: string; title: string; group: string; summary: string; about: string; sections: { h: string; text: string; code: string }[] };
export type DocsText = { lang: string; pages: DocText[] };
/** A piece of text, marked if the query matched it. */
export type Part = { text: string; hit?: boolean };
export type DocResult = {
  href: string;
  title: Part[];
  group: string;
  /** Where the passage is: a heading of the page, or nothing for its opening. */
  heading: string;
  /** Which <h2> of the page the passage is under, from 1; 0 is before the first. */
  section: number;
  passage: Part[];
  /** The matched words in the passage, to find it again on the page. */
  words: string[];
  /** Whether every word of the query was found. */
  complete: boolean;
  score: number;
};

// ---------- Folding ----------

const CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
const WORD = /[\p{L}\p{N}\p{M}]/u;
const ACCENTED = /[\p{Script=Latin}\p{Script=Greek}\p{Script=Cyrillic}]/u;
const NOT_WORD = /[^\p{L}\p{N}\p{M}]+/u;

function foldChar(ch: string) {
  const code = ch.codePointAt(0)!;
  if (code < 128) return code >= 65 && code <= 90 ? String.fromCharCode(code + 32) : ch;
  if (code >= 0x4e00 && code <= 0x9fff) return ch;
  const out = ch.normalize("NFKC").toLowerCase();
  return ACCENTED.test(out) ? out.normalize("NFD").replace(/\p{M}+/gu, "").normalize("NFC") : out;
}

/** The folded text, and where each of its units came from in the original, so a match can be marked there. */
function foldWithMap(text: string) {
  let folded = "";
  const map: number[] = [];
  let at = 0;
  for (const ch of text) {
    const f = foldChar(ch);
    for (let k = 0; k < f.length; k++) map.push(at);
    folded += f;
    at += ch.length;
  }
  map.push(at);
  return { folded, map };
}
export const fold = (text: string) => foldWithMap(text).folded;

// ---------- The index ----------

type FieldName = "title" | "about" | "heading" | "summary" | "body" | "group" | "code";
type Field = { name: FieldName; text: string; folded: string; map: number[]; section: number };
type Doc = { page: DocText; fields: Field[] };
export type DocsIndex = { lang: string; docs: Doc[]; vocabulary: Map<string, number>; average: Partial<Record<FieldName, number>> };

/** How much a match in each field counts. Short fields that name the page count far more than text that mentions it. */
const WEIGHT: Record<FieldName, number> = { title: 10, heading: 4, summary: 3, about: 3, group: 1, body: 1, code: 0.6 };
/** Added on top for a match here, so a page named for a word ranks above one that uses it often. */
const NAMING: Partial<Record<FieldName, number>> = { title: 1.2, heading: 0.5, summary: 0.35, about: 0.35 };
/** Scored against their length (BM25F). */
const LONG = new Set<FieldName>(["body", "code"]);
/** The fields a passage is cut from. */
const SHOWN = new Set<FieldName>(["heading", "summary", "body", "code"]);

/** The words of spaced scripts in some texts, with how often each occurs. */
export function wordsOf(texts: Iterable<string>) {
  const words = new Map<string, number>();
  for (const text of texts) {
    for (const word of text.split(NOT_WORD)) if (word.length > 2 && !CJK.test(word)) words.set(word, (words.get(word) ?? 0) + 1);
  }
  return words;
}

export function indexDocs({ lang, pages }: DocsText): DocsIndex {
  const docs = pages.map((page): Doc => {
    const field = (name: FieldName, text: string, section = 0): Field => ({ name, text, section, ...foldWithMap(text) });
    const fields = [field("title", page.title), field("summary", page.summary), field("about", page.about), field("group", page.group)];
    page.sections.forEach((s, i) => fields.push(field("heading", s.h, i), field("body", s.text, i), field("code", s.code, i)));
    return { page, fields: fields.filter((f) => f.text) };
  });
  const all = docs.flatMap((d) => d.fields);
  const average: DocsIndex["average"] = {};
  for (const name of LONG) {
    const lengths = all.filter((f) => f.name === name).map((f) => f.folded.length);
    average[name] = lengths.reduce((sum, n) => sum + n, 0) / (lengths.length || 1);
  }
  return { lang, docs, vocabulary: wordsOf(all.map((f) => f.folded)), average };
}

// ---------- The query ----------

type Alternative = { text: string; quality: number };
type Term = { text: string; cjk: boolean; last: boolean; parts: string[]; ways: Alternative[] };

function cjkWords(run: string) {
  if (typeof Intl.Segmenter === "function") return [...new Intl.Segmenter("zh", { granularity: "word" }).segment(run)].filter((s) => s.isWordLike).map((s) => s.segment);
  // Without a Segmenter, pairs of characters stand in for words.
  return Array.from({ length: run.length - 1 }, (_, i) => run.slice(i, i + 2));
}

/** The query's words. Chinese and Japanese are split from the letters beside them: "React图标" is two. */
function termsOf(query: string) {
  const pieces = fold(query.trim()).split(NOT_WORD).flatMap((chunk) => chunk.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]+|[^\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]+/gu) ?? []);
  const words = [...new Set(pieces)];
  return words.map((text, i): Omit<Term, "ways"> => {
    const cjk = CJK.test(text);
    return { text, cjk, last: i === words.length - 1 && !/\s$/.test(query), parts: cjk && text.length > 3 ? cjkWords(text) : [] };
  });
}

/** Damerau–Levenshtein distance, giving up past `max`. */
function distance(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let before: number[] = [], last = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      let d = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, before[j - 2] + 1);
      row.push(d);
    }
    if (Math.min(...row) > max) return max + 1;
    before = last;
    last = row;
  }
  return last[b.length];
}

/** The words nearest to one that is not there as typed, one letter away, or two for a long word. */
export function nearest(words: Map<string, number>, typed: string): string[] {
  const max = typed.length > 7 ? 2 : typed.length > 3 ? 1 : 0;
  if (!max || CJK.test(typed)) return [];
  const near: { word: string; d: number; count: number }[] = [];
  for (const [word, count] of words) {
    if (word.startsWith(typed)) return [];
    const d = distance(typed, word, max);
    if (d <= max) near.push({ word, d, count });
  }
  return near.sort((a, b) => a.d - b.d || b.count - a.count).slice(0, 3).map((n) => n.word);
}

// ---------- Matching ----------

type Hit = { start: number; end: number; quality: number };
const isWord = (ch: string | undefined) => ch !== undefined && WORD.test(ch);

/** Where a word is in a field: 1 for a whole word, less for the start of one, least for its inside. */
function find(f: Field, { text, quality }: Alternative, { cjk, last }: Pick<Term, "cjk" | "last">): Hit[] {
  const hits: Hit[] = [];
  // A lone letter says something only in a name.
  if (!cjk && text.length < 2 && f.name !== "title") return hits;
  for (let at = f.folded.indexOf(text); at >= 0 && hits.length < 24; at = f.folded.indexOf(text, at + text.length)) {
    const end = at + text.length;
    let fit = 1;
    if (!cjk) {
      const starts = !isWord(f.folded[at - 1]), ends = !isWord(f.folded[end]);
      if (!starts && text.length < 3) continue;
      if (!starts) fit = 0.4;
      else if (!ends) fit = last ? 0.85 : 0.6;
    }
    hits.push({ start: at, end, quality: fit * quality });
  }
  return hits;
}

function findTerm(f: Field, term: Term): Hit[] {
  for (const way of term.ways) {
    const hits = find(f, way, term);
    if (hits.length) return hits;
  }
  const parts = term.parts.length > 1 ? term.parts.map((text) => find(f, { text, quality: 0.7 }, { cjk: true, last: false })) : [];
  return parts.every((h) => h.length) ? parts.flat() : [];
}

// ---------- Passages ----------

const PASSAGE = 140;

/** The matches as ranges of the original text, joined where they touch. */
function ranges(f: Field, hits: Hit[]) {
  const out: [number, number][] = [];
  for (const [start, end] of hits.map((h) => [f.map[h.start], f.map[h.end]]).sort((a, b) => a[0] - b[0])) {
    const last = out[out.length - 1];
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else out.push([start, end]);
  }
  return out;
}

function mark(text: string, marked: [number, number][], from = 0, to = text.length): Part[] {
  const parts: Part[] = [];
  let at = from;
  for (const [start, end] of marked) {
    if (start < at || end > to) continue;
    if (start > at) parts.push({ text: text.slice(at, start) });
    parts.push({ text: text.slice(start, end), hit: true });
    at = end;
  }
  if (at < to) parts.push({ text: text.slice(at, to) });
  return parts;
}

/** The stretch of text with the most matches in it, cut between words, from the start of a sentence where one is near. */
function passage(text: string, marked: [number, number][]): Part[] {
  if (text.length <= PASSAGE) return mark(text, marked);
  let first = 0, most = 0;
  marked.forEach(([start], i) => {
    const count = marked.filter(([, end], j) => j >= i && end - start <= PASSAGE).length;
    if (count > most) { most = count; first = start; }
  });
  let from = Math.max(0, first - 32);
  const sentence = Math.max(text.lastIndexOf(". ", first) + 2, text.lastIndexOf("。", first) + 1, text.lastIndexOf("，", first) + 1);
  if (sentence > from && sentence <= first && sentence > 2) from = sentence;
  else if (from > 0) {
    const space = text.indexOf(" ", from);
    if (space >= 0 && space < first) from = space + 1;
  }
  let to = Math.min(text.length, from + PASSAGE);
  if (to < text.length) {
    const space = text.lastIndexOf(" ", to);
    if (space > to - 20 && space > first + 12) to = space;
  }
  return [...(from > 0 ? [{ text: "…" }] : []), ...mark(text, marked, from, to), ...(to < text.length ? [{ text: "…" }] : [])];
}

// ---------- Search ----------

/** The pages that answer a query, best first. */
export function searchDocs(index: DocsIndex, query: string, limit = 20): DocResult[] {
  const terms = termsOf(query).map((t): Term => ({ ...t, ways: [{ text: t.text, quality: 1 }, ...nearest(index.vocabulary, t.text).map((text) => ({ text, quality: 0.6 }))] }));
  if (!terms.length) return [];
  const phrase = fold(query.trim());
  const found = index.docs.flatMap((doc) => {
    const each = terms.map(() => ({ weight: 0, naming: 0 }));
    const hits = new Map<Field, (Hit & { term: number })[]>();
    terms.forEach((term, i) => {
      for (const f of doc.fields) {
        const got = findTerm(f, term);
        if (!got.length) continue;
        const length = LONG.has(f.name) ? 0.4 + 0.6 * (f.folded.length / index.average[f.name]!) : 1;
        each[i].weight += (WEIGHT[f.name] * got.slice(0, 10).reduce((sum, h) => sum + h.quality, 0)) / length;
        each[i].naming = Math.max(each[i].naming, (NAMING[f.name] ?? 0) * Math.max(...got.map((h) => h.quality)));
        hits.set(f, [...(hits.get(f) ?? []), ...got.map((h) => ({ ...h, term: i }))]);
      }
    });
    const matched = each.filter((t) => t.weight > 0).length;
    return matched ? [{ doc, each, hits, matched }] : [];
  });
  // A word few pages have says more than one most of them do.
  const rarity = terms.map((_, i) => {
    const n = found.filter((d) => d.each[i].weight > 0).length;
    return Math.log(1 + (index.docs.length - n + 0.5) / (n + 0.5));
  });
  return found
    .map(({ doc, each, hits, matched }) => {
      let score = each.reduce((sum, t, i) => sum + (t.weight ? rarity[i] * ((t.weight * 2.6) / (t.weight + 1.6) + t.naming * 2) : 0), 0);
      if (terms.length > 1) for (const f of doc.fields) if (f.folded.includes(phrase)) score += (NAMING[f.name] ?? 0.2) * 4;
      // The page called exactly that comes first: React, then React Native.
      const title = fold(doc.page.title);
      if (title.startsWith(phrase)) score += title === phrase ? 6 : 3;
      return { doc, hits, matched, score };
    })
    .sort((a, b) => b.matched - a.matched || b.score - a.score)
    .slice(0, limit)
    .map(({ doc, hits, matched, score }) => {
      const { page, fields } = doc;
      // The text to show holds the most of the query's words; prose comes before code.
      let best: Field | null = null, most = 0;
      for (const [f, got] of hits) {
        const rank = SHOWN.has(f.name) ? new Set(got.map((h) => h.term)).size * 100 + WEIGHT[f.name] * 10 + Math.min(got.length, 9) : 0;
        if (rank > most) { best = f; most = rank; }
      }
      // Under a heading that matched, its text says more than the heading again.
      const shown = best?.name === "heading" ? (fields.find((f) => f.name === "body" && f.section === best!.section) ?? best) : (best ?? fields.find((f) => f.name === "summary"));
      const marked = (f: Field | undefined) => ranges(f!, hits.get(f!) ?? []);
      const parts = shown ? passage(shown.text, marked(shown)) : [];
      const section = shown?.section ?? 0;
      return {
        href: page.href,
        title: mark(page.title, marked(fields.find((f) => f.name === "title"))),
        group: page.group,
        heading: section ? page.sections[section].h : "",
        section,
        passage: parts,
        words: parts.filter((p) => p.hit).map((p) => p.text),
        complete: matched === terms.length,
        score,
      };
    });
}
