"use client";
// The search button in the header, and the keys that open the search window from any page: ⌘K or
// Ctrl+K, and /. The window's code loads once someone is about to use it.
import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import { flushSync } from "react-dom";
import { SearchIcon } from "@/components/kit/ui-icons";
import { Kbd } from "@/components/ui/kbd";
import { useLocale, useTr } from "@/lib/use-locale";
import type { SearchWindowProps } from "./search-window";

type WindowModule = typeof import("./search-window");
let code: Promise<WindowModule> | null = null;
const loadCode = () => (code ??= import("./search-window").catch((e) => { code = null; throw e; }));

/** Marks a page's own search field, which keeps the / key. */
const OWN_SEARCH = "[data-own-search]";
const EDITABLE = "input, textarea, select, [contenteditable]";

export function SearchLauncher() {
  const tr = useTr();
  const locale = useLocale();
  const [Window, setWindow] = useState<ComponentType<SearchWindowProps> | null>(null);
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const load = useCallback(() => loadCode().then((m) => { setWindow(() => m.SearchWindow); return m; }), []);
  // The pointer or the focus on the button says it is about to be used.
  const prepare = () => { load().then((m) => m.preloadSearch(locale), () => { /* asked again on a click */ }); };
  const show = () => {
    if (Window) {
      // Opened within the tap, so a phone brings its keyboard up for the field.
      flushSync(() => setOpen(true));
      input.current?.focus({ preventScroll: true });
    } else load().then(() => setOpen(true), () => { /* offline: the button can be pressed again */ });
  };

  // A touch screen gives no sign before the tap, so there the code loads once the page has settled.
  useEffect(() => {
    if (!matchMedia("(pointer: coarse)").matches) return;
    const timer = setTimeout(() => { load().catch(() => { /* loaded on the tap instead */ }); }, 2500);
    return () => clearTimeout(timer);
  }, [load]);

  const showNow = useRef(show);
  useEffect(() => { showNow.current = show; });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing || e.altKey) return;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && !e.shiftKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) setOpen(false);
        else showNow.current();
      } else if (e.key === "/" && !mod && !open) {
        if ((e.target as Element | null)?.closest?.(EDITABLE) || document.querySelector(`${OWN_SEARCH}, [role=dialog]`)) return;
        e.preventDefault();
        showNow.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Which key it is depends on the visitor's system, which the prerendered page doesn't know.
  const [mac, setMac] = useState<boolean | null>(null);
  useEffect(() => setMac(/Mac|iPhone|iPad/.test(navigator.platform)), []);

  const label = tr("Search icons and docs", "搜索图标和文档");
  return (
    <>
      {/* A field where the bar has all its links, which gives way first when they are long. On phones it is as wide as its icon,
          set apart from the framed button beside it by the space between the nav's labels. */}
      <button
        type="button"
        aria-label={label}
        aria-haspopup="dialog"
        aria-keyshortcuts="Meta+K Control+K /"
        data-tip={label}
        onPointerEnter={prepare}
        onFocus={prepare}
        onClick={show}
        className="tap relative flex h-8 w-4.5 shrink-0 max-sm:me-1 items-center justify-center gap-2 rounded-control text-control text-muted-foreground transition-colors hover:text-foreground sm:w-8 sm:hover:bg-muted lg:w-64 lg:min-w-35 lg:shrink lg:justify-start lg:border lg:border-input-edge lg:bg-input-fill lg:ps-2.5 lg:pe-1.5 lg:shadow-(--control-field-shadow) lg:hover:bg-input-fill"
      >
        <SearchIcon className="size-[18px] shrink-0 lg:size-4" />
        <span className="hidden min-w-0 truncate lg:inline">{tr("Search icons", "搜索图标")}</span>
        {/* Room for the wider of the two, so the words keep theirs once the key is known. */}
        <span className="ms-auto hidden w-11 shrink-0 justify-end lg:flex"><Kbd className="min-w-8">{mac === null ? "" : mac ? "⌘K" : "Ctrl K"}</Kbd></span>
      </button>
      {Window && <Window open={open} onOpenChange={setOpen} input={input} mac={mac !== false} />}
    </>
  );
}
