"use client";
import { use } from "react";
import { usePathname } from "next/navigation";
import { loadMessages, localeOf, localize, needsMessages, pick, type Locale } from "./i18n";

/** The language of the current page. */
export const useLocale = () => localeOf(usePathname());

/**
 * Waits for a language's text, holding the page as it is until it arrives. The promise is read
 * on every render, also once the text is here. When React renders a component again after a
 * wait, it matches the promises the component reads by their order, so leaving this one out the
 * second time gave its text to the next hook that reads a promise. In development that hook is
 * usePathname(), and the page failed on the first request in each language.
 */
function useMessages(locale: Locale) {
  if (needsMessages(locale)) use(loadMessages(locale));
}

/** Chooses the text for the current page, from its English and Simplified Chinese. */
export function useTr() {
  const locale = useLocale();
  useMessages(locale);
  return <T,>(en: T, zh: T, vars?: Record<string, string | number>) => pick(locale, en, zh, vars);
}

/** Turns an English site path into the current page's language. */
export function useLocalize() {
  const locale = useLocale();
  return (path: string) => localize(path, locale);
}
