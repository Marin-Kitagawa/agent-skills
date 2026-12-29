import { LANGUAGES, type Locale } from "./i18n";

/** When the list of community packages was last checked and changed. Update it with the list. */
export const COMMUNITY_UPDATED = "2026-12-28";

/** A date such as 2026-12-28 written out in the page's language. */
export const longDate = (date: string, locale: Locale) =>
  new Intl.DateTimeFormat(LANGUAGES.find((l) => l.code === locale)?.tag ?? "en", { dateStyle: "long", timeZone: "UTC" }).format(new Date(date));
