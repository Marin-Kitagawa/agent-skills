"use client";
import Link from "next/link";
import { startTransition, useCallback, useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { preload, preloadModule } from "react-dom";
import { PageNewTabIcon, RulerIcon, SearchIcon, SketchSearchIcon } from "@/components/kit/ui-icons";
import { copyText } from "@/components/copy-button";
import { Input } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { Segmented } from "@/components/kit/segmented";
import { SizeField } from "@/components/kit/size-control";
import { warmIcon } from "@/components/kit/icon-image";
import { Swatches } from "@/components/kit/swatches";
import { Glide } from "@/components/kit/glide";
import { ScrollArea } from "@/components/ui/scroll-area";
import { controlsCard, heading, navItem, textLink } from "@/components/kit/styles";
import { BottomNav } from "@/components/kit/bottom-nav";
import { useCollection } from "@/lib/collection";
import { SetsEntry } from "@/learn/sets-entry";
import { setPath, type BrowserSet } from "@/learn/set-paths";
import { latestIn, loadIcon, loadIndex, loadKeywords, loadKeywordsLater, onKeywords, peekIcon, peekKeywords, prepare, searchObjects, type Category, type IconIndex, type IconMeta, type IconStyle, type Searchable } from "@/lib/icons";
import { track } from "@/lib/analytics";
import { onBrowseRequest } from "@/lib/browse-request";
import { markFeatureSeen, markIconSeen, markNewSetSeen, useFeatureSeen, useNewSetSeen } from "@/lib/seen-new";
import { decodeSketchQuery, encodeSketchStrokes, loadSketch, searchSketch } from "@/lib/sketch";
import type { Stroke } from "@/lib/sketch-ink";
import { agentPrompt, asset, requestUrl } from "@/lib/site";
import { NewDot } from "@/components/kit/new-mark";
import { cn } from "@/lib/utils";
import { useLocale, useLocalize, useTr } from "@/lib/use-locale";
import { usePhone } from "@/lib/use-phone";
import { IconGrid, IconGridWait } from "./icon-grid";
import { IconDialog } from "./icon-dialog";
import { SketchPad } from "./sketch-pad";
import { LineStrokeField, LineVariantSwitch } from "./line-look";
import { LineShapeControls } from "./line-shape-controls";
import { StyleIndex } from "./style-index";
import { MIXED, MIXED_TONES, STYLE_OPTIONS, colorFor, mixedColor, mixedColors, pickColor, swatchesFor, usePrefs } from "./prefs";
import { useDark, useLineInk } from "@/lib/use-dark";

/** The prefix that marks an icon set among the sidebar entries; category ids never contain a colon. */
const SET = "set:";
const readUrl = () => {
  if (typeof window === "undefined") return { q: "", cat: "", icon: "", style: "", sketch: "" };
  const p = new URLSearchParams(window.location.search);
  const set = p.get("set");
  return { q: p.get("q") ?? "", cat: set ? `${SET}${set}` : (p.get("category") ?? ""), icon: p.get("icon") ?? "", style: p.get("style") ?? "", sketch: p.get("sketch") ?? "" };
};
/** Whether the page was reloaded with this sketch in its address. Reloading starts over with an empty pad; opening a link shows its drawing. */
const reloadedWith = (sketch: string) => {
  const [page] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  return page?.type === "reload" && new URL(page.name).searchParams.get("sketch") === sketch;
};
const writeUrl = (s: { q: string; cat: string; icon: string; style: IconStyle; sketch: string }) => {
  const p = new URLSearchParams();
  if (s.style !== "layered") p.set("style", s.style);
  if (s.q) p.set("q", s.q);
  if (s.cat.startsWith(SET)) p.set("set", s.cat.slice(SET.length));
  else if (s.cat) p.set("category", s.cat);
  if (s.icon) p.set("icon", s.icon);
  if (s.sketch) p.set("sketch", s.sketch);
  const qs = p.toString();
  window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
};

const noKeywords = () => null;
/** The category entry that lists the icons marked new. */
const NEW_CAT = "new";

/** The icons a sidebar entry shows: the new ones, an icon set's in the set's order, or a category's. */
function iconsFor(all: Searchable[], query: string, cat: string, sets: BrowserSet[]) {
  if (cat === NEW_CAT) return latestIn(all, query);
  if (cat.startsWith(SET)) {
    const names = sets.find((x) => SET + x.id === cat)?.icons ?? [];
    const byName = new Map(all.map((i) => [i.name, i]));
    const members = names.flatMap((n) => byName.get(n) ?? []);
    if (!query.trim()) return members;
    // A badged icon in a set stands for itself, not for its object.
    return searchObjects(members.map((i) => (i.base ? { ...i, base: undefined } : i)), query).flatMap((i) => byName.get(i.name) ?? []);
  }
  return searchObjects(all, query, cat);
}

/** Those of `scope` that look like the drawing, best first. When there is a text query too, its order counts as much. A badged icon is found by its object's shape. */
async function findSketched(style: IconStyle, strokes: Stroke[], scope: Searchable[], all: Searchable[], queried: boolean): Promise<Searchable[]> {
  if (!scope.length) return [];
  const rank = new Map(scope.map((m, i) => [m.base ?? m.name, i]));
  const bases = all.reduce((n, m) => n + (m.base ? 0 : 1), 0);
  const matches = await searchSketch(style, strokes, {
    ids: scope.length < bases ? [...rank.keys()] : undefined,
    limit: queried ? 500 : 150,
    min: queried ? 0 : 0.5,
  });
  const scored = matches.flatMap(({ id, score }) => {
    const at = rank.get(id);
    return at === undefined ? [] : [{ item: scope[at], score: queried ? (1 - at / scope.length + score) / 2 : score }];
  });
  return scored.sort((a, b) => b.score - a.score).map((s) => s.item);
}

/**
 * `fresh`: the styles with new icons, so the New category has its place before the icons load.
 * `sets`: each style's icon sets, on the English and Chinese pages, which open in place.
 * `footer`: the layered style's "All icons by category" section, shown under the browser while
 * the layered style is on show; the other styles show their own in its place.
 */
export function IconBrowser({ categories: cats, firstChunk, fresh, sets, footer }: { categories: Category[]; firstChunk?: string; fresh?: IconStyle[]; sets?: Record<IconStyle, BrowserSet[]>; footer?: React.ReactNode }) {
  // Both start downloading with the page instead of waiting for the app to start.
  preload(asset("/data/index.json"), { as: "fetch", crossOrigin: "anonymous" });
  if (firstChunk) preloadModule(asset(firstChunk), { as: "script" });
  const tr = useTr();
  const loc = useLocalize();
  const locale = useLocale();
  const phone = usePhone();
  const [index, setIndex] = useState<IconIndex | null>(null);
  const keywords = useSyncExternalStore(onKeywords, () => peekKeywords(locale), noKeywords);
  const [styleKey, setStyleKey] = useState<IconStyle>("layered");
  // Whether the style was switched here. The one the page opens in is in place at once, without the switch's motion.
  const [switched, setSwitched] = useState(false);
  const listOf = (ix: IconIndex, style: IconStyle) => (style === "duotone" ? ix.duotone : style === "line" ? ix.line : ix.icons);
  const list = useMemo(() => (index ? prepare(listOf(index, styleKey), keywords ?? {}, locale) : []), [index, keywords, locale, styleKey]);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [sketchOpen, setSketchOpen] = useState(false);
  const sketchBox = useRef<HTMLDivElement>(null);
  const sketchButton = useRef<HTMLButtonElement>(null);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  /** What the drawing found, and in which style. */
  const [found, setFound] = useState<{ style: IconStyle; items: Searchable[] } | null>(null);
  const [sketchLoading, setSketchLoading] = useState(false);
  const [sketchError, setSketchError] = useState(false);
  const [open, setOpen] = useState<IconMeta | null>(null);
  // The colour of the tile that opened the dialog, so the preview matches it in mixed mode.
  const [openColor, setOpenColor] = useState<string | null>(null);
  // While on, clicking a tile adds it to the collection instead of opening it.
  const [selecting, setSelecting] = useState(false);
  // Only a slider drag lets the grid trail the size; a saved size applies at once.
  const [sizing, setSizing] = useState(false);
  const [prefs, setPrefs] = usePrefs();
  // The two-tone and line styles show their own, smaller lists, with their own icon sets and New
  // category; the visitor's collection and the layered variants stay with the layered icons. The
  // page follows the style on show (styleKey), which trails the one picked until its first
  // screen is ready.
  const duo = styleKey !== "layered";
  const dark = useDark(), lineInk = useLineInk();
  const color = colorFor(prefs, styleKey, dark), palette = swatchesFor(styleKey, dark);
  const openMixed = mixedColor(open?.base ?? open?.name ?? "");
  const query = useDeferredValue(q);
  const input = useRef<HTMLInputElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  const [failed, setFailed] = useState(false);
  // What the address asks for shows from the first paint, while the icons are still loading.
  useLayoutEffect(() => {
    const u = readUrl();
    if (u.q) setQ(u.q);
    if (u.cat) setCat(u.cat);
    // A sketch in the address opens the pad and starts matching once the index is ready.
    const decoded = reloadedWith(u.sketch) ? [] : decodeSketchQuery(u.sketch);
    if (decoded.length) {
      setStrokes(decoded);
      setSketchOpen(true);
    }
    // Links to a layered icon set name the layered style too, so a saved style doesn't hide the set.
    if (u.style === "layered" || u.style === "duotone" || u.style === "line") setPrefs({ style: u.style });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Until the icons are here nothing has to wait for them, so the page takes the visitor's style before it is painted.
  useLayoutEffect(() => { if (!index) setStyleKey(prefs.style); }, [index, prefs.style]);
  const load = useCallback(() => {
    setFailed(false);
    loadIndex().then((ix) => {
      setIndex(ix);
      const u = readUrl();
      if (u.q) loadKeywords(locale).catch(() => { /* names and tags still search */ });
      else loadKeywordsLater(locale);
      if (u.icon) setOpen(listOf(ix, u.style === "duotone" || u.style === "line" ? u.style : "layered").find((i) => i.name === u.icon) ?? null);
    }, () => setFailed(true));
  }, []);
  useEffect(load, [load]);
  useEffect(() => { if (index) writeUrl({ q, cat, icon: open?.name ?? "", style: prefs.style, sketch: encodeSketchStrokes(strokes) }); }, [q, cat, open, index, prefs.style, strokes]);
  // An icon found with the site's search on this page opens here.
  useEffect(() => onBrowseRequest(({ style, icon }) => {
    setPrefs({ style });
    setOpenColor(null);
    setOpen((index && listOf(index, style).find((i) => i.name === icon)) ?? null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [index]);
  const sketchActive = strokes.length > 0;
  const needSketch = sketchOpen || sketchActive;
  useEffect(() => {
    if (!needSketch) {
      setSketchLoading(false);
      setSketchError(false);
      return;
    }
    let live = true;
    setSketchError(false);
    setSketchLoading(true);
    loadSketch(styleKey).then(
      () => { if (live) setSketchLoading(false); },
      () => {
        if (!live) return;
        setSketchLoading(false);
        setSketchError(true);
      },
    );
    return () => { live = false; };
  }, [needSketch, styleKey]);
  // A switch closes an open icon of the other style.
  useEffect(() => {
    setOpen((o) => (o && (o.style ?? "layered") !== prefs.style ? null : o));
  }, [prefs.style]);
  // The page shows a newly picked style only once the icons of its first screen are ready (data
  // loaded, bitmaps drawn), then the sidebar, the toolbar and the grid change in one go: nothing
  // shows empty tiles or a half-switched page in between. A slow network still switches in time.
  const gridBox = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const target = prefs.style;
    if (target === styleKey || !index) return;
    let live = true;
    // What the drawing finds in the new style, shown along with it.
    let hits: Searchable[] | null = null;
    const show = () => {
      if (!live) return;
      startTransition(() => {
        if (hits) setFound({ style: target, items: hits });
        setSwitched(true);
        setStyleKey(target);
      });
    };
    const timer = setTimeout(show, 800);
    // The icons the new list puts where tiles are on screen now.
    const box = gridBox.current, h = window.innerHeight;
    const shown = box ? [...box.querySelectorAll<HTMLElement>("[data-index]")].filter((el) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < h; }).map((el) => Number(el.dataset.index)) : [];
    const from = shown.length ? Math.min(...shown) : 0, to = shown.length ? Math.max(...shown) + 1 : 48;
    const next = prepare(listOf(index, target), keywords ?? {}, locale);
    const texts = iconsFor(next, query, cat, sets?.[target] ?? []);
    const drawn = strokes.length ? findSketched(target, strokes, texts, next, Boolean(query.trim())).then((items) => { hits = items; return items; }, () => texts) : Promise.resolve(texts);
    const cols = box ? Math.max(4, Math.floor((box.clientWidth + 10) / (tile + 10))) : 8;
    const look = colorFor(prefs, target, dark);
    drawn.then((all) => {
      const metas = all.slice(from, to) as IconMeta[];
      const mixed = look === MIXED ? mixedColors(all.map((m) => m.name), cols) : null;
      return Promise.all(metas.map((m) => loadIcon(m)))
        .then(() => target === "line" ? undefined : Promise.all(metas.map((m, k) => {
          const icon = peekIcon(m.name, m.style);
          return icon ? warmIcon(icon, { color: mixed ? mixed[from + k] : look, variant: prefs.variant }, prefs.size) : undefined;
        })));
    }).then(show, show);
    return () => { live = false; clearTimeout(timer); };
    // Only a new pick starts this; the rest is read as it is at that moment.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefs.style, index]);
  const styleCats = useMemo(() => (duo && index ? cats.filter((c) => listOf(index, styleKey).some((i) => i.category === c.id)) : cats), [duo, index, cats, styleKey]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // ⌘K opens the site's search, on this page too.
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && document.activeElement?.tagName !== "INPUT") {
        e.preventDefault();
        input.current?.focus();
        // The shortcut puts the caret in the field as a click would, so the field's edge stays plain too.
        document.documentElement.setAttribute("data-pointer", "");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // The style on show has a New category only while some of its icons are new.
  const newSet = useMemo(() => list.filter((i) => i.new).map((i) => i.name).join(","), [list]);
  const hasNew = index ? newSet !== "" : Boolean(fresh?.includes(styleKey));
  // The icon sets of the style on show, and the one open in the grid.
  const styleSets = useMemo(() => sets?.[styleKey] ?? [], [sets, styleKey]);
  const openSet = cat.startsWith(SET) ? styleSets.find((x) => SET + x.id === cat) : undefined;
  // The sets list in the sidebar stays open while one of them is on show, and opens and closes on its entry.
  const [setsOpen, setSetsOpen] = useState(false);
  useEffect(() => { if (openSet) setSetsOpen(true); }, [openSet]);
  // An address asking for New in a style without new icons, or for a set the style doesn't have,
  // shows all of them instead.
  useEffect(() => { if (index && ((cat === NEW_CAT && !hasNew) || (cat.startsWith(SET) && !openSet))) setCat(""); }, [index, cat, hasNew, openSet]);
  const newSeen = useNewSetSeen(newSet);
  // Opening the New category, or an icon in it, retires its mark.
  useEffect(() => { if (newSet && cat === NEW_CAT) markNewSetSeen(newSet); }, [cat, newSet]);
  useEffect(() => { if (open?.new) markIconSeen(open.name); }, [open]);
  const textResults = useMemo(() => iconsFor(list, query, cat, styleSets), [list, query, cat, styleSets]);
  // A new drawing is sent off before the page renders for it, so the results are often there right after.
  const early = useRef<{ strokes: Stroke[]; scope: Searchable[]; items: Promise<Searchable[]> } | null>(null);
  const draw = (next: Stroke[]) => {
    const items = next.length && index ? findSketched(styleKey, next, textResults, list, Boolean(query.trim())) : null;
    items?.catch(() => { /* handled where it is used */ });
    early.current = items && { strokes: next, scope: textResults, items };
    setStrokes(next);
  };
  // The search runs in a worker, and the last results stay until the new ones are there. Showing them
  // gives way to the pointer, so a stroke begun meanwhile is drawn without a hitch.
  useEffect(() => {
    if (!sketchActive) { setFound(null); return; }
    if (!index) return;
    let live = true;
    const search = early.current?.strokes === strokes && early.current.scope === textResults ? early.current.items : findSketched(styleKey, strokes, textResults, list, Boolean(query.trim()));
    search.then(
      (items) => { if (live) startTransition(() => setFound({ style: styleKey, items })); },
      () => { /* the pad says so; see above */ },
    );
    return () => { live = false; };
  }, [sketchActive, index, styleKey, strokes, textResults, list, query]);
  const shown = sketchActive && found?.style === styleKey ? found.items : textResults;
  // Closing the pad keeps the drawing, so the controls beneath it can be used on the results.
  const sketchSeen = useFeatureSeen("sketch");
  const toggleSketch = () => { markFeatureSeen("sketch"); setSketchOpen((v) => !v); };
  useEffect(() => {
    if (!sketchOpen || open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && !e.defaultPrevented) setSketchOpen(false); };
    // A click outside closes it too. Only one that also began outside counts, so neither a line
    // drawn past the edge nor a touch that scrolls the results does.
    let outside = false;
    const onDown = (e: PointerEvent) => { outside = !sketchBox.current?.contains(e.target as Node) && !sketchButton.current?.contains(e.target as Node); };
    const onClick = () => { if (outside) setSketchOpen(false); outside = false; };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("click", onClick, true);
    };
  }, [sketchOpen, open]);

  // A new category or query starts from the top of the grid, not somewhere in the middle
  // of a list that has just changed under the page. The page stops exactly where the
  // toolbar sticks, so the toolbar and the sidebar stay where they were.
  const restScroll = useCallback(() => {
    const toolbar = bar.current, column = toolbar?.parentElement;
    if (!toolbar || !column) return Infinity;
    const stuckAt = parseFloat(getComputedStyle(toolbar).top) || (document.querySelector("header")?.offsetHeight ?? 0);
    const pulledUp = parseFloat(getComputedStyle(toolbar).marginTop) || 0;
    return Math.ceil(column.getBoundingClientRect().top + window.scrollY + pulledUp - stuckAt);
  }, []);
  const first = useRef(true);
  useLayoutEffect(() => {
    if (first.current) { first.current = false; return; }
    const top = restScroll();
    if (window.scrollY > top) window.scrollTo({ top, behavior: "instant" });
  }, [cat, query, restScroll]);

  // Search analytics: one event per settled query.
  useEffect(() => {
    if (query.trim().length < 2) return;
    const id = setTimeout(() => track(shown.length ? "search" : "search_empty", { q: query.trim().toLowerCase().slice(0, 40), results: shown.length }), 1200);
    return () => clearTimeout(id);
  }, [query, shown.length]);

  const openIcon = useCallback((m: IconMeta, color?: string) => {
    setOpen(m);
    if (color) setOpenColor(color);
    track("icon_open", { icon: m.name });
  }, []);
  // Category analytics: one event per category the visitor stays on, once per page load,
  // so clicking through the list does not send an event for every category passed.
  const catTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const trackedCats = useRef(new Set<string>());
  useEffect(() => () => clearTimeout(catTimer.current), []);
  const pickCat = (id: string) => {
    setCat(id);
    clearTimeout(catTimer.current);
    if (!id || trackedCats.current.has(id)) return;
    catTimer.current = setTimeout(() => {
      trackedCats.current.add(id);
      track("filter_category", { category: id });
    }, 1500);
  };
  // Category links filter in place; opening one in a new tab still goes to its page.
  const filterTo = (e: React.MouseEvent, id: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    pickCat(id);
  };
  // The category list: the sidebar on wide screens, the bottom sheet on phones, whose rows are taller.
  const categoryList = (sheet = false) => {
    const big = sheet ? "py-2.5 text-body" : undefined;
    return (
      <>
        <Glide still selector="[aria-current=true]" className="rounded-control bg-muted" />
        <button type="button" aria-current={!cat} onClick={() => pickCat("")} className={cn(navItem({ active: !cat }), big)}>
          <span className="truncate">{tr("All", "全部")}</span>
        </button>
        {hasNew && (
          <button type="button" aria-current={cat === NEW_CAT} onClick={() => pickCat(NEW_CAT)} className={cn(navItem({ active: cat === NEW_CAT }), big)}>
            <span className="truncate">{tr("New", "新增")}</span>
            {index && !newSeen && <NewDot />}
          </button>
        )}
        <SetsEntry style={styleKey} sets={styleSets} current={openSet?.id ?? ""} open={setsOpen} onToggle={() => setSetsOpen((v) => !v)} onPick={(e, id) => filterTo(e, SET + id)} rowClassName={big} />
        {/* The phone's sheet is titled Categories itself where there are no icon sets above them. */}
        {(!sheet || styleSets.length > 0) && <p className="px-2.5 pt-2 pb-1 text-control font-semibold text-foreground">{tr("Categories", "分类")}</p>}
        {styleCats.map((c) => (
          <a key={c.id} href={asset(loc(`/icons/category/${c.id}/`))} aria-current={cat === c.id} onClick={(e) => filterTo(e, c.id)} className={cn(navItem({ active: cat === c.id }), big)}>
            <span className="truncate">{tr(c.en, c.zh ?? c.en)}</span>
          </a>
        ))}
      </>
    );
  };
  const saved = useCollection().length;
  const catName = openSet ? openSet.name : cat === NEW_CAT ? tr("New", "新增") : cat ? (() => { const c = cats.find((x) => x.id === cat); return c ? tr(c.en, c.zh ?? c.en) : ""; })() : tr("All", "全部");
  const related = useMemo(() => {
    if (!open) return [];
    const root = open.base ?? open.name;
    return list.filter((i) => i.name === root || i.base === root);
  }, [open, list]);

  // Only layered icons have pages of their own; the other styles share the page of the same name.
  const openPage = useMemo(() => {
    const name = open?.base ?? open?.name;
    return name && index?.icons.some((i) => !i.base && i.name === name) ? name : undefined;
  }, [open, index]);

  // The grid may trail the slider, which keeps the thumb under the pointer.
  const trailingSize = useDeferredValue(prefs.size);
  const gridSize = sizing ? trailingSize : prefs.size;
  const tile = 64 + gridSize * 1.5;
  // Rendered in the panel on wide screens and in the bottom bar on narrow ones, where it is quiet beside the category.
  const selectButton = (className: string, quiet = false) => (
    <Button className={className} variant={selecting ? "default" : quiet ? "ghost" : "outline"} aria-pressed={selecting} onClick={() => setSelecting((v) => !v)}>
      {selecting ? tr("Done", "完成") : tr("Select", "多选")}
    </Button>
  );
  return (
    <>
    <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
      <aside className="hidden lg:block">
        {/* The list scrolls from the header to just above the bottom of the window; its padding lines the first row up with the search box. */}
        <div className="sticky top-header -mt-stick">
          <ScrollArea bar={false} arrows="plain" className="max-h-[calc(100dvh-var(--header)-0.75rem)]" viewClassName="pt-stick pb-10">
            <nav className="relative isolate space-y-0.5">{categoryList()}</nav>
          </ScrollArea>
        </div>
      </aside>
      <div className="min-w-0 space-y-5 lg:space-y-3">
        {/* The opaque band reaches up to the header, so tiles scrolling past never show
            between the header and the search box, and fade out below the controls. */}
        <div ref={bar} className="relative z-30 max-lg:contents lg:pointer-events-none lg:sticky lg:top-header lg:-mt-stick lg:-mb-1 lg:pt-stick lg:pb-6 lg:before:absolute lg:before:inset-0 lg:before:-z-10 lg:before:bg-background/85 lg:before:backdrop-blur-xl lg:before:[mask-image:linear-gradient(to_bottom,black_calc(100%-1.5rem),transparent)]">
          <div className="flex flex-col gap-3 max-lg:contents lg:pointer-events-auto">
          {/* Below the desktop layout only the search box stays in view. The band around it reaches above it, so its margin
              keeps the box where every page starts. */}
          <div className="max-lg:sticky max-lg:-mt-2 max-lg:top-header max-lg:z-30 max-lg:-mx-gutter max-lg:bg-background/80 max-lg:px-gutter max-lg:py-2 max-lg:backdrop-blur-xl">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute top-1/2 start-3.5 size-[18px] -translate-y-1/2 text-muted-foreground" />
            <Input
              ref={input}
              data-own-search
              value={q}
              onChange={(e) => { setQ(e.target.value); }}
              onFocus={() => { loadKeywords(locale).catch(() => { /* names and tags still search */ }); }}
              placeholder={phone ? tr("Search icons", "搜索图标") : tr("Search by name, shape or meaning", "按名称、形状或含义搜索")}
              className="h-11 rounded-card pe-20 ps-10 text-body max-sm:pe-12"
              aria-label={tr("Search icons", "搜索图标")}
            />
            <Kbd className="absolute top-1/2 end-11 -translate-y-1/2 max-sm:hidden pointer-coarse:hidden">/</Kbd>
            <button
              ref={sketchButton}
              type="button"
              aria-expanded={sketchOpen}
              aria-label={tr("Draw to search", "手绘搜索")}
              data-tip={tr("Draw to search", "手绘搜索")}
              onClick={toggleSketch}
              onPointerEnter={() => { loadSketch(styleKey).catch(() => { /* the pad says so once it is open */ }); }}
              className={cn("absolute top-1/2 end-2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground", sketchActive && "text-brand hover:text-brand aria-expanded:text-brand")}
            >
              <SketchSearchIcon className="size-[18px]" />
              {!sketchSeen && <NewDot className="absolute top-1 end-1" />}
            </button>
            {/* The pad floats over the controls, so opening or enlarging it moves nothing on the page.
                It stays mounted while closed, which keeps its undo history. */}
            <div ref={sketchBox} className={cn("absolute top-full end-0 z-10 mt-2 rounded-lg bg-popover text-popover-foreground shadow-float ring-1 ring-float-edge max-sm:w-full max-sm:max-w-[min(24rem,60svh)]", !sketchOpen && "hidden")}>
              <SketchPad
                strokes={strokes}
                onChange={draw}
                onClose={() => setSketchOpen(false)}
                loading={sketchLoading}
                error={sketchError}
              />
            </div>
          </div>
          </div>
          <div className={cn(controlsCard, "max-lg:mt-2 max-lg:mb-3")}>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Swatches
              className="w-full flex-nowrap justify-between sm:w-auto sm:flex-wrap sm:justify-start max-sm:[&>button]:aspect-square max-sm:[&>button]:h-auto max-sm:[&>button]:min-w-0 max-sm:[&>button]:shrink"
              value={color}
              options={[
                { value: MIXED, name: tr("Mixed", "多色"), ...MIXED_TONES },
                ...palette,
              ]}
              onChange={(next) => setPrefs(pickColor(next, styleKey, dark))}
              label={tr("Accent color", "主色")}
              customLabel={tr("Custom color", "自定义颜色")}
              hexLabel={tr("Hex color", "十六进制颜色")}
            />
            {/* The style and its variants (彩色/柔和, or the line variants) share a row; on phones
                each takes a full row, its items equally wide. */}
            <div className="flex grow flex-wrap items-center gap-2 max-sm:w-full max-sm:flex-col max-sm:items-stretch">
            <Segmented
              fill
              value={prefs.style}
              onChange={(style) => { setSelecting(false); if ((cat === NEW_CAT && !(index && listOf(index, style).some((i) => i.new))) || (cat.startsWith(SET) && !sets?.[style]?.some((x) => SET + x.id === cat))) setCat(""); setPrefs({ style }); track("switch_style", { style }); }}
              label={tr("Style", "风格")}
              options={STYLE_OPTIONS.map((o) => ({ value: o.value, label: tr(o.en, o.zh) }))}
            />
            {styleKey === "line" && <LineVariantSwitch />}
            {!duo && (
              <Segmented
                fill
                value={prefs.variant}
                onChange={(variant) => setPrefs({ variant })}
                label={tr("Variant", "样式")}
                options={[{ value: "color", label: tr("Color", "彩色") }, { value: "soft", label: tr("Soft", "柔和") }]}
              />
            )}
            </div>
            {/* The button to pick several icons, the size, and in the line style the stroke width, end the row. The style switches take the free
                space, so on one line these stand at its end, and where they wrap, at the start of the next.
                On phones they share a full row. */}
            <div className="flex gap-2 max-sm:w-full">
              {!duo && selectButton("max-lg:hidden")}
              <SizeField
                icon={RulerIcon}
                className="max-sm:flex-1"
                label={tr("Icon size", "尺寸")}
                commonLabel={tr("Common icon sizes", "常用尺寸")}
                pixelsLabel={tr("Icon size in pixels", "尺寸（像素）")}
                value={prefs.size}
                min={16}
                max={64}
                step={4}
                presets={[16, 24, 32, 48]}
                onChange={(size) => { setSizing(true); setPrefs({ size }); }}
              />
              {styleKey === "line" && <LineStrokeField className="max-sm:flex-1" />}
            </div>
          </div>
            {/* The row opens and closes by its height, so the grid below slides instead of jumping. Only its height
                is clipped: the slider's bead stands at the very edge, and its shadow reaches past the sides. */}
            <div aria-hidden={styleKey !== "line"} inert={styleKey !== "line"} className={cn("grid", switched && "transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none", styleKey === "line" ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
              <div className="min-h-0 overflow-y-clip">
                <LineShapeControls className="mt-3 border-t pt-3" />
              </div>
            </div>
          </div>
          </div>
        </div>
        <div className="min-h-dvh" aria-busy={!index && !failed}>
          {openSet && (
            // The set on show, with a link that opens its own page in a new tab.
            <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2">
              <h2 className={cn("min-w-0 truncate", heading)}>{openSet.title}</h2>
              <span className="text-control text-muted-foreground">{locale === "zh" ? `${openSet.icons.length} 个图标` : `${openSet.icons.length} icons`}</span>
              <a href={asset(loc(setPath(styleKey, openSet.id)))} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "ghost", size: "sm", className: "max-sm:-ms-2.5 sm:-me-2.5 sm:ms-auto font-normal text-muted-foreground" })}>
                <PageNewTabIcon data-icon="inline-start" />{locale === "zh" ? "打开合集页" : "Open set page"}
                <span className="sr-only">{locale === "zh" ? "（在新标签页打开）" : " (opens in a new tab)"}</span>
              </a>
            </div>
          )}
          {failed ? (
            <div className="grid place-items-center gap-3 rounded-card border border-dashed py-20 text-center">
              <p className="text-muted-foreground">{tr("The icons could not be loaded.", "图标加载失败")}</p>
              <Button variant="outline" size="xl" onClick={load}>{tr("Try again", "重试")}</Button>
            </div>
          ) : !index ? (
            // As tall as a long list, so the images of the section below it are not loaded as if near the view.
            <div className={cn(!cat && !q && "min-h-[calc(100dvh+2600px)]")}><IconGridWait tile={tile} size={gridSize} count={openSet?.icons.length} /></div>
          ) : shown.length === 0 ? (
            // One quiet line, with what to do about it as links.
            <div className="flex flex-col items-center gap-2 px-4 py-16 text-center text-control text-muted-foreground">
              <SearchIcon className="size-5" />
              <p className="max-w-full truncate">
                {query.trim()
                  ? tr("No icons for “{query}”", "未找到与“{query}”相关的图标", { query: query.trim() })
                  : sketchActive
                    ? tr("No icons match your drawing", "没有与手绘匹配的图标")
                    : tr("No icons here yet", "暂无图标")}
              </p>
              {(query.trim() || !sketchActive) && (
                <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-foreground">
                  <a href={requestUrl(query)} target="_blank" rel="noreferrer" onClick={() => track("request_icon", { q: query })} className={cn("tap relative", textLink)}>
                    {tr("Request this icon", "申请此图标")}
                  </a>
                  <button type="button" onClick={() => { copyText(agentPrompt(query, locale)); track("request_icon", { q: query, via: "agent_prompt" }); }} className={cn("tap relative", textLink)}>
                    {tr("Copy agent prompt", "复制提示词")}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div ref={gridBox}>
              <IconGrid icons={shown} tile={tile} size={gridSize} color={color} variant={prefs.variant} selecting={selecting && !duo} activeName={open?.name} onOpen={openIcon} />
            </div>
          )}
        </div>
      </div>
      {/* Phones choose the category from a bar at the bottom, with Select beside it. */}
      <BottomNav
        className="lg:hidden"
        title={styleSets.length ? tr("Icons", "图标") : tr("Categories", "分类")}
        raised={saved > 0}
        label={<>{catName}{index ? <span className="ms-1.5 font-normal text-muted-foreground tabular-nums">{shown.length}</span> : failed ? null : <span aria-hidden className="skeleton-in ms-1.5 inline-block h-2.5 w-[4ch] rounded-sm bg-skeleton" />}</>}
        trailing={!duo && <>
          <span aria-hidden className="h-5 w-px bg-border" />
          {selectButton("h-9 rounded-pill px-3.5", true)}
        </>}
      >
        <nav className="relative isolate space-y-0.5">{categoryList(true)}</nav>
      </BottomNav>
      <IconDialog
        meta={open}
        related={related}
        page={openPage}
        categories={index?.categories ?? []}
        color={color !== MIXED ? color : openColor ?? (styleKey === "line" ? lineInk(openMixed) : openMixed)}
        variant={prefs.variant}
        badge={prefs.badge}
        onBadge={(badge) => setPrefs({ badge })}
        onColor={(next) => setPrefs(pickColor(next, styleKey, dark))}
        onClose={() => { setOpen(null); setOpenColor(null); }}
        onOpen={openIcon}
        onCategory={(id) => { pickCat(id); setOpen(null); setOpenColor(null); }}
        onKeyword={(word) => { setQ(word); setCat(""); setOpen(null); setOpenColor(null); }}
      />
    </div>
    {/* Follows the style on show, so it changes in the same render as the grid. */}
    {footer && (styleKey === "layered" ? footer : (
      <StyleIndex
        style={styleKey}
        icons={list}
        categories={cats}
        onCategory={filterTo}
        onIcon={(e, m) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); openIcon(m); }}
      />
    ))}
    </>
  );
}
