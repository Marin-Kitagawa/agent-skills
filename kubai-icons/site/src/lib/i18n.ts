// Language handling. English lives at the site root and every other language under its own
// prefix, so each language has its own addresses. Simplified Chinese keeps its text beside the
// English in the code; the other languages look the English up in their files in src/i18n.
// Every function here is safe on the server.
import languages from "./languages.json";
import { BASE } from "./site";

export type Locale = "en" | "zh" | "zh-hant" | "es" | "pt" | "fr" | "de" | "it" | "ru" | "tr" | "ar" | "hi" | "id" | "vi" | "ja" | "ko";
export type Language = { code: Locale; name: string; tag: string; og: string; dir?: string };
export type Messages = Record<string, string>;
type Vars = Record<string, string | number>;

export const LANGUAGES = languages as Language[];
const BY_CODE = new Map(LANGUAGES.map((l) => [l.code as string, l]));
/** The languages whose text comes from src/i18n. */
export const CATALOG_LOCALES = LANGUAGES.map((l) => l.code).filter((c) => c !== "en" && c !== "zh");

/** Languages whose nav labels fill a narrow header. There, some of what is beside the nav is left out or put in the menu. */
export const LONG_NAV: ReadonlySet<Locale> = new Set<Locale>(["de", "ru", "tr", "id", "vi", "ja", "ar"]);

export const languageOf = (locale: Locale) => BY_CODE.get(locale)!;
/** Only English and Simplified Chinese have a page per icon. Elsewhere an icon opens in the browser. */
export const hasIconPages = (locale: Locale) => locale === "en" || locale === "zh";

const ICON_PAGE = /^\/icons\/(?!submit\/|sets\/)([^/?#]+)\/$/;
// Icon sets are written in English and Simplified Chinese only.
const SETS_PAGE = /^\/icons\/sets\//;
/** True for an English address that exists only in English and Simplified Chinese. */
export const isEnZhOnly = (path: string) => ICON_PAGE.test(path) || SETS_PAGE.test(path);

/** The language of a path. */
export function localeOf(path: string | null | undefined): Locale {
  const first = path?.split("/")[1];
  return first && first !== "en" && BY_CODE.has(first) ? (first as Locale) : "en";
}

/** The same page in a language. Paths outside the site, such as full URLs, are not expected here. */
export function localize(path: string, locale: Locale) {
  const from = localeOf(path);
  const bare = from === "en" ? path : path.slice(from.length + 1) || "/";
  if (locale === "en") return bare;
  if (hasIconPages(locale)) return `/${locale}${bare}`;
  const icon = bare.match(ICON_PAGE);
  if (icon) return `/${locale}/icons/?icon=${icon[1]}`;
  // Elsewhere the nearest page that every language has.
  if (SETS_PAGE.test(bare)) return `/${locale}/icons/`;
  return `/${locale}${bare}`;
}

const LOADERS: Record<string, () => Promise<{ default: Messages }>> = {
  "zh-hant": () => import("@/i18n/zh-hant/ui.json"),
  "es": () => import("@/i18n/es/ui.json"),
  "pt": () => import("@/i18n/pt/ui.json"),
  "fr": () => import("@/i18n/fr/ui.json"),
  "de": () => import("@/i18n/de/ui.json"),
  "it": () => import("@/i18n/it/ui.json"),
  "ru": () => import("@/i18n/ru/ui.json"),
  "tr": () => import("@/i18n/tr/ui.json"),
  "ar": () => import("@/i18n/ar/ui.json"),
  "hi": () => import("@/i18n/hi/ui.json"),
  "id": () => import("@/i18n/id/ui.json"),
  "vi": () => import("@/i18n/vi/ui.json"),
  "ja": () => import("@/i18n/ja/ui.json"),
  "ko": () => import("@/i18n/ko/ui.json"),
};
const loaded = new Map<Locale, Messages>();
const loading = new Map<Locale, Promise<Messages>>();

/** Whether a language's text comes from a file that has to be fetched. */
export const needsMessages = (locale: Locale) => locale in LOADERS;

/** Fetches a language's text once. Afterwards `pick` can use it. */
export function loadMessages(locale: Locale): Promise<Messages> {
  const load = LOADERS[locale];
  if (!load) return Promise.resolve({});
  let promise = loading.get(locale);
  if (!promise) {
    const fetched: Promise<Messages> = load().then(({ default: messages }) => {
      loaded.set(locale, messages);
      // Marked the way React marks a promise it has read, so `use` returns the text at once
      // instead of waiting a turn for a promise that has already settled.
      Object.assign(fetched, { status: "fulfilled", value: messages });
      return messages;
    });
    promise = fetched;
    loading.set(locale, promise);
  }
  return promise;
}

const fill = (text: string, vars: Vars) => text.replace(/\{(\w+)\}/g, (all, key) => (key in vars ? String(vars[key]) : all));

/**
 * The text for a language. English first, so the original stays readable beside its
 * translation. Text may hold {placeholders} for `vars`. A language without a translation
 * shows the English.
 */
export function pick<T>(locale: Locale, en: T, zh: T, vars?: Vars): T {
  const chosen = locale === "zh" ? zh : typeof en === "string" && locale !== "en" ? (loaded.get(locale)?.[en] ?? en) : en;
  return (vars && typeof chosen === "string" ? fill(chosen, vars) : chosen) as T;
}

/** Text with no Simplified Chinese beside it in the code. */
export const translated = (locale: Locale, en: string, vars?: Vars) => pick(locale, en, en, vars);

/** Marks English text defined away from where it is translated, so the text check finds it. */
export const msg = (en: string) => en;

/** The language of the page being viewed, for code outside React. */
export const browserLocale = (): Locale =>
  typeof window === "undefined" ? "en" : localeOf(window.location.pathname.slice(BASE.length));
