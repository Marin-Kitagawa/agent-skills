// The language a reader picked from the language menu, kept so the language suggestion
// (components/language-hint.tsx) no longer offers another.
import type { Locale } from "./i18n";

export const CHOICE_KEY = "kubai-icons:lang";
export const HINT_KEY = "kubai-icons:lang-hint";

export function rememberLanguage(code: Locale) {
  try {
    localStorage.setItem(CHOICE_KEY, code);
    localStorage.removeItem(HINT_KEY);
  } catch { /* blocked */ }
}
