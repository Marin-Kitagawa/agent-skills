// The icon sets of each style. The two-tone and line sets are the layered ones, keeping only the
// icons the style has; a set left with too few icons is not offered in that style. Their titles
// and descriptions name the style, so each style's pages read as their own. The line style also has sets
// of its own, listed first.
import { iconByName, styleIcons, styleIconsByName } from "@/lib/catalog";
import type { IconMeta } from "@/lib/icons";
import { COLLECTIONS, LINE_COLLECTIONS, type Collection } from "./collections";
import { SET_STYLES, type BrowserSet, type SetStyle } from "./set-paths";

/** Fewer icons than this and a set is left out of a style. */
const MIN_ICONS = 10;

type StyleWords = {
  /** The style's name as it starts a title, and in Chinese. */
  en: string;
  zh: string;
};

const WORDS: Record<Exclude<SetStyle, "layered">, StyleWords> = {
  duotone: {
    en: "Two-tone",
    zh: "双色",
  },
  line: {
    en: "Line",
    zh: "线性",
  },
};

/** "Dashboard & …" becomes "dashboard & …"; a leading acronym such as "AI" or "IoT" stays. */
const lowerFirst = (s: string) => (/^[A-Z]\w*[A-Z]/.test(s) ? s : s[0].toLowerCase() + s.slice(1));

/** A set's titles with the style's name in front. */
const styledTitles = (c: Collection, w: StyleWords) => ({
  title: `${w.en} ${lowerFirst(c.title)}`,
  zhTitle: `${w.zh}${/^[A-Za-z]/.test(c.zhTitle) ? " " : ""}${c.zhTitle}`,
});

function restyle(c: Collection, style: Exclude<SetStyle, "layered">, has: Set<string>): Collection {
  const w = WORDS[style];
  return {
    ...c,
    ...styledTitles(c, w),
    // The Go packages have only the layered style.
    description: c.description.replace(/^Animated /, `Animated ${w.en.toLowerCase()} `).replace(", Go and", " and"),
    zhDescription: c.zhDescription.replace("动态", `${w.zh}动态`).replace("、Go 组件", " 组件"),
    icons: c.icons.filter((n) => has.has(n)),
  };
}

const cache = new Map<SetStyle, Collection[]>();
/** A style's icon sets. */
export function setsOf(style: SetStyle): Collection[] {
  if (style === "layered") return COLLECTIONS;
  let sets = cache.get(style);
  if (!sets) {
    const has = new Set(styleIcons(style).map((i) => i.name));
    const own = style === "line" ? LINE_COLLECTIONS.map((c) => ({ ...c, ...styledTitles(c, WORDS.line) })) : [];
    sets = [...own, ...COLLECTIONS.map((c) => restyle(c, style, has)).filter((c) => c.icons.length >= MIN_ICONS)];
    cache.set(style, sets);
  }
  return sets;
}

export const setOf = (style: SetStyle, id: string) => setsOf(style).find((c) => c.id === id);

/** The styles a set is offered in. */
export const stylesWith = (id: string): SetStyle[] => SET_STYLES.filter((s) => !!setOf(s, id));

/** A set's icons in its style, in the set's order. */
export function iconsOfSet(style: SetStyle, c: Collection): IconMeta[] {
  if (style === "layered") return c.icons.map(iconByName).filter((i): i is IconMeta => !!i);
  const byName = styleIconsByName(style);
  return c.icons.map((n) => byName.get(n)).filter((i): i is IconMeta => !!i);
}

/** Other sets of the same style: those the set names, then the ones that share the most icons with it. */
export function relatedSets(style: SetStyle, c: Collection, limit = 4) {
  const own = new Set(c.icons);
  const named = c.related ?? [];
  return setsOf(style)
    .filter((o) => o.id !== c.id)
    .map((o) => ({ o, shared: named.includes(o.id) ? Infinity : o.icons.filter((i) => own.has(i)).length }))
    .sort((a, b) => (a.shared === b.shared ? 0 : b.shared - a.shared))
    .slice(0, limit)
    .map(({ o }) => o);
}

/** Every style's sets for the icon browser, in English or Chinese. */
export function browserSets(locale: "en" | "zh"): Record<SetStyle, BrowserSet[]> {
  const zh = locale === "zh";
  const one = (style: SetStyle) =>
    setsOf(style).map((c) => {
      const plain = [...COLLECTIONS, ...LINE_COLLECTIONS].find((p) => p.id === c.id)!;
      return {
        id: c.id,
        name: zh ? plain.zhTitle.replace(/图标$/, "") : plain.title.replace(/ icons$/, ""),
        title: zh ? c.zhTitle : c.title,
        icons: c.icons,
      };
    });
  return { layered: one("layered"), duotone: one("duotone"), line: one("line") };
}
