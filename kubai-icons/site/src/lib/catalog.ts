// The icon list at build time, read from the same index the browser loads.
import fs from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";
import type { Locale } from "./i18n";
import { localName, withLocalWords, type Category, type IconIndex, type IconMeta, type IconStyle, type KeywordIndex, type RawKeywords } from "./icons";

let cached: IconIndex | null = null;
const index = () => (cached ??= JSON.parse(fs.readFileSync(path.join(process.cwd(), "public/data/index.json"), "utf8")) as IconIndex);

/** The path of the module holding the default grid's opening screens. */
export const firstChunk = () => `/data/icons/_first.js?v=${index().hashes._first}`;

/** Every icon, badged versions included. */
export const iconCount = () => index().icons.length;
/** How many icons the two-tone style has; the home page counts them with the layered ones. */
export const duotoneCount = () => index().duotone?.length ?? 0;
/** How many icons the line style has; counted with the others too. */
export const lineCount = () => index().line?.length ?? 0;

/** The gzipped size in bytes of each named icon's ES module, or 0 if it is not built. */
/** Gzipped size of each icon's module in a style ("layered" reads the main icons). */
export const moduleBytes = (names: string[], style: "layered" | "duotone" | "line" = "layered") =>
  names.map((name) => {
    try {
      return gzipSync(fs.readFileSync(path.join(process.cwd(), "../packages/core/dist", style === "layered" ? "icons" : `${style}/icons`, `${name}.js`))).length;
    } catch {
      return 0;
    }
  });

const readData = <T,>(file: string) => JSON.parse(fs.readFileSync(path.join(process.cwd(), "public/data", file), "utf8")) as T;
const keywordsCache = new Map<Locale, KeywordIndex>();
function keywords(locale: Locale) {
  let all = keywordsCache.get(locale);
  if (!all) {
    all = withLocalWords(readData<RawKeywords>("keywords.json"), locale === "en" || locale === "zh" ? undefined : readData(`keywords/${locale}.json`));
    keywordsCache.set(locale, all);
  }
  return all;
}
/** An icon's Chinese search words; the first is its name in Chinese. */
export const zhWords = (name: string) => keywords("zh")[name]?.local ?? [];
/** An icon's name in a language, with its badge if it has one. */
export const localNameOf = (meta: IconMeta, locale: Locale) => localName(meta, keywords(locale), locale);

/** Base icons only: a badged version is shown on its base icon's page. */
export const baseIcons = () => index().icons.filter((i) => !i.base);
export const iconByName = (name: string) => baseIcons().find((i) => i.name === name);
/** The icon and all of its badged versions. */
export const familyOf = (name: string) => index().icons.filter((i) => i.name === name || i.base === name);
/** The same family in the styles that also draw it, each icon marked with its style. */
export const stylesOf = (name: string): Partial<Record<IconStyle, IconMeta[]>> => {
  const drawn = (style: "duotone" | "line") => {
    const icons = (index()[style] ?? []).filter((i) => i.name === name || i.base === name).map((i) => ({ ...i, style }));
    return icons.some((i) => !i.base) ? { [style]: icons } : {};
  };
  return { layered: familyOf(name), ...drawn("duotone"), ...drawn("line") };
};
export const allCategories = (): Category[] => {
  const used = new Set(baseIcons().map((i) => i.category));
  return index().categories.filter((c) => used.has(c.id));
};
export const categoryById = (id: string) => allCategories().find((c) => c.id === id);
export const iconsIn = (category: string) => baseIcons().filter((i) => i.category === category);

/** The base icons of the two-tone or the line style, each marked with its style. */
export const styleIcons = (style: "duotone" | "line"): IconMeta[] => (index()[style] ?? []).filter((i) => !i.base).map((i) => ({ ...i, style }));

/** The names of icons that all three styles draw, from the showcase page's wall, whose layered icons load as one chunk. */
export function sharedIcons(limit: number): string[] {
  const [duotone, line] = [styleIcons("duotone"), styleIcons("line")].map((icons) => new Set(icons.map((i) => i.name)));
  return (index().showcase ?? []).filter((name) => iconByName(name) && duotone.has(name) && line.has(name)).slice(0, limit);
}

/** Every icon of the two-tone or the line style by name, badged versions included, each marked with its style. */
export const styleIconsByName = (style: "duotone" | "line") => new Map((index()[style] ?? []).map((i): [string, IconMeta] => [i.name, { ...i, style }]));

/** Icons to suggest beside one: most shared tags first, then others from its category. */
export function relatedTo(meta: IconMeta, limit = 12) {
  const tags = new Set(meta.tags);
  const score = (i: IconMeta) => i.tags.filter((t) => tags.has(t)).length;
  return baseIcons()
    .filter((i) => i.name !== meta.name && (i.category === meta.category || score(i) > 0))
    .map((i) => ({ i, s: score(i) * 2 + (i.category === meta.category ? 1 : 0) }))
    .sort((a, b) => b.s - a.s || a.i.name.localeCompare(b.i.name))
    .slice(0, limit)
    .map(({ i }) => i);
}

/** The styles with icons marked new. */
export const freshStyles = (): IconStyle[] => {
  const ix = index();
  return ([["layered", ix.icons], ["duotone", ix.duotone], ["line", ix.line]] as const).flatMap(([style, icons]) => (icons?.some((i) => i.new) ? [style] : []));
};

/** The icons on the showcase page's wall, as the build put them in their own chunk. */
export const showcaseIcons = () => index().showcase ?? [];
