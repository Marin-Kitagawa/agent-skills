"use client";
/*
 * The language suggestion. The site never changes a page's language on its own: a reader
 * who opens a page in a language their browser doesn't list gets a small card, in their own
 * language, offering the same page in it.
 *
 * It stays out of the way:
 * - Nothing shows when the browser lists the page's language anywhere among the reader's
 *   languages, when the reader has picked a language from the language menu, in a frame, or
 *   in an automated browser.
 * - It appears a moment after the page, at a corner, and never takes focus.
 * - Shown and left alone, it waits a day before showing again, so moving between pages
 *   shows it once.
 * - Turned down ("Not now", the close button or Escape), it waits 7 days, then 30, and after
 *   the third time it stops offering that language.
 * - Without localStorage it cannot keep count, so it shows nothing.
 */
import { useEffect, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { XIcon } from "@/components/kit/ui-icons";
import { useLanguages } from "@/components/language-switch";
import { browserLocale, languageOf, LANGUAGES, type Locale } from "@/lib/i18n";
import { CHOICE_KEY, HINT_KEY as STATE_KEY } from "@/lib/language-choice";
import { useLocale } from "@/lib/use-locale";

const DAY = 24 * 60 * 60 * 1000;
const COOLDOWNS = [7 * DAY, 30 * DAY];
const SHOWN_GAP = DAY;
const DELAY = 1500;

// In each language: the offer, the switch, turning it down, closing. Written in the language
// itself, since the reader may not read the page's language at all.
const TEXT: Record<Locale, [string, string, string, string]> = {
  "en": ["This page is available in English.", "Switch to English", "Not now", "Close"],
  "zh": ["本页面有简体中文版本", "切换到简体中文", "暂不切换", "关闭"],
  "zh-hant": ["本頁面有繁體中文版本", "切換到繁體中文", "暫不切換", "關閉"],
  "ja": ["このページは日本語でもご覧いただけます。", "日本語に切り替える", "今はしない", "閉じる"],
  "ko": ["이 페이지는 한국어로도 볼 수 있습니다.", "한국어로 전환", "나중에", "닫기"],
  "es": ["Esta página está disponible en español.", "Cambiar a español", "Ahora no", "Cerrar"],
  "pt": ["Esta página está disponível em português.", "Mudar para português", "Agora não", "Fechar"],
  "fr": ["Cette page est disponible en français.", "Passer en français", "Pas maintenant", "Fermer"],
  "de": ["Diese Seite gibt es auch auf Deutsch.", "Auf Deutsch wechseln", "Jetzt nicht", "Schließen"],
  "it": ["Questa pagina è disponibile in italiano.", "Passa all’italiano", "Non ora", "Chiudi"],
  "ru": ["Эта страница доступна на русском языке.", "Перейти на русский", "Не сейчас", "Закрыть"],
  "tr": ["Bu sayfanın Türkçe sürümü var.", "Türkçeye geç", "Şimdi değil", "Kapat"],
  "ar": ["هذه الصفحة متاحة باللغة العربية.", "التبديل إلى العربية", "ليس الآن", "إغلاق"],
  "hi": ["यह पेज हिन्दी में भी उपलब्ध है।", "हिन्दी पर स्विच करें", "अभी नहीं", "बंद करें"],
  "id": ["Halaman ini tersedia dalam Bahasa Indonesia.", "Beralih ke Bahasa Indonesia", "Nanti saja", "Tutup"],
  "vi": ["Trang này có phiên bản tiếng Việt.", "Chuyển sang tiếng Việt", "Để sau", "Đóng"],
};

type State = { lang: Locale; declined: number; declinedAt?: number; shownAt?: number };

function storage() {
  try {
    const probe = "__kubai";
    localStorage.setItem(probe, probe);
    localStorage.removeItem(probe);
    return localStorage;
  } catch {
    return null;
  }
}
const readState = (): State | null => {
  try { return JSON.parse(localStorage.getItem(STATE_KEY) || "null"); } catch { return null; }
};
const writeState = (value: State) => {
  try { localStorage.setItem(STATE_KEY, JSON.stringify(value)); } catch { /* full or blocked */ }
};

const CODES = new Set<string>(LANGUAGES.map((l) => l.code));

/**
 * A browser language tag as one of the site's languages, or null. zh-TW, zh-HK, zh-MO and
 * zh-Hant read Traditional Chinese; other Chinese tags read Simplified.
 */
function siteLang(tag: string): Locale | null {
  const value = tag.toLowerCase();
  if (value.startsWith("zh")) return /hant|-tw|-hk|-mo/.test(value) && !value.includes("hans") ? "zh-hant" : "zh";
  const id = value.split("-")[0];
  return CODES.has(id) ? (id as Locale) : null;
}

/** The reader's first language the site has, unless the page is already in one they read. */
function wanted(page: Locale): Locale | null {
  const readable = (navigator.languages?.length ? navigator.languages : [navigator.language])
    .map((tag) => siteLang(String(tag || "")))
    .filter((id): id is Locale => id !== null);
  return readable.length && !readable.includes(page) ? readable[0] : null;
}

function mayShow(target: Locale) {
  const state = readState();
  if (!state || state.lang !== target) return true;
  const now = Date.now();
  const declined = state.declined || 0;
  if (declined > COOLDOWNS.length) return false;
  if (declined && now < (state.declinedAt ?? 0) + COOLDOWNS[declined - 1]) return false;
  return !(state.shownAt && now < state.shownAt + SHOWN_GAP);
}

/** The card offering this page in the reader's own language. */
export function LanguageHint() {
  const locale = useLocale();
  const { links } = useLanguages();
  const [target, setTarget] = useState<Locale | null>(null);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      const store = storage();
      if (!store || window.top !== window || navigator.webdriver) return;
      if (store.getItem(CHOICE_KEY)) return;
      const next = wanted(browserLocale());
      if (!next || !mayShow(next)) return;
      const old = readState();
      writeState({ ...(old?.lang === next ? old : { lang: next, declined: 0 }), shownAt: Date.now() });
      setTarget(next);
    }, DELAY);
    return () => clearTimeout(timer);
  }, []);

  function leave() {
    setLeaving(true);
    setTimeout(() => {
      setTarget(null);
      setLeaving(false);
    }, 200);
  }
  function decline() {
    if (!target) return;
    const old = readState();
    const declined = (old?.lang === target ? old.declined || 0 : 0) + 1;
    writeState({ lang: target, declined, declinedAt: Date.now() });
    leave();
  }

  const open = target !== null && !leaving && locale !== target;
  useEffect(() => {
    if (!open) return;
    // Escape closes an open menu or dialog first; only a bare Escape reaches here.
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (document.querySelector("[role=dialog], [role=menu], [aria-expanded=true]")) return;
      decline();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  // Gone once the reader is on that language, by this card or the language menu.
  if (target === null || locale === target) return null;

  const [offer, go, stay, close] = TEXT[target];
  const { tag, dir } = languageOf(target);
  const link = links.find((l) => l.code === target)!;

  return (
    <aside
      role="region"
      aria-live="polite"
      aria-label={offer}
      lang={tag}
      dir={dir ?? "ltr"}
      data-leaving={leaving || undefined}
      className="fixed end-[max(1.25rem,env(safe-area-inset-right))] bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-50 w-[min(21rem,calc(100vw-2rem))] rounded-2xl border bg-popover/95 p-4 pe-11 text-control text-popover-foreground shadow-lg backdrop-blur-xl animate-in fade-in-0 slide-in-from-bottom-3 duration-300 ease-out data-leaving:animate-out data-leaving:fade-out-0 data-leaving:slide-out-to-bottom-2 data-leaving:duration-200 data-leaving:fill-mode-forwards motion-reduce:slide-in-from-bottom-0 motion-reduce:data-leaving:slide-out-to-bottom-0 max-sm:inset-x-3 max-sm:bottom-[calc(max(1.25rem,env(safe-area-inset-bottom))+3.5rem)] max-sm:w-auto"
    >
      <p className="mb-3">{offer}</p>
      <div className="flex flex-wrap items-center gap-1.5">
        {/* Follows the language menu's link, which also keeps the choice. */}
        <a href={link.href} hrefLang={tag} onClick={link.onClick} className={buttonVariants({ size: "lg" })}>
          {go}
        </a>
        <Button size="lg" variant="ghost" className="text-muted-foreground" onClick={decline}>
          {stay}
        </Button>
      </div>
      <Button size="icon-sm" variant="ghost" aria-label={close} className="absolute top-2 end-2 rounded-full text-muted-foreground" onClick={decline}>
        <XIcon />
      </Button>
    </aside>
  );
}
