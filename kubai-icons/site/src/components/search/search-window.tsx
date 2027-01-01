"use client";
// The site's search: icons of every style and the docs, from any page. On a wide screen it is a
// window near the top of the page, on a phone a drawer. Neither dims the page behind.
//
// Keys: up and down move through the results, and once moving, left and right cross a row of icons;
// Enter opens, ⌘/Ctrl+Enter opens in a new tab; Escape clears the field, then closes.
import { useDeferredValue, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode, type RefObject } from "react";
import { usePathname } from "next/navigation";
import { showPassage } from "@/components/docs/found-passage";
import { usePrefs } from "@/components/browser/prefs";
import { IntentLink } from "@/components/kit/intent-link";
import { chip, textLink } from "@/components/kit/styles";
import { ArrowDownIcon, ArrowLeftIcon, ArrowUpIcon, CircleXFillIcon, CommandIcon, EnterKeyIcon, FileTextIcon, SearchIcon } from "@/components/kit/ui-icons";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { ScrollArea } from "@/components/ui/scroll-area";
import { track } from "@/lib/analytics";
import { requestBrowse } from "@/lib/browse-request";
import { fold, type DocResult, type Part } from "@/lib/docs-search";
import { hasIconPages, localize, type Locale } from "@/lib/i18n";
import { localName, type IconMeta, type KeywordIndex } from "@/lib/icons";
import { requestUrl } from "@/lib/site";
import { useLocale, useLocalize, useTr } from "@/lib/use-locale";
import { usePhone } from "@/lib/use-phone";
import { cn } from "@/lib/utils";
import { plainDoc, preloadSearch, searchIcons, useDocResults, useSearchData } from "./search-data";
import { SearchIconImage } from "./search-icon";
import { clearRecent, readRecent, rememberRecent } from "./search-recent";

export { preloadSearch };

export type SearchWindowProps = { open: boolean; onOpenChange: (open: boolean) => void; input: RefObject<HTMLInputElement | null>; mac: boolean };

export function SearchWindow({ open, onOpenChange, input, mac }: SearchWindowProps) {
  const phone = usePhone();
  const tr = useTr();
  // Escape first empties the field; the panel says whether it had something to empty.
  const clear = useRef<() => boolean>(() => false);
  // After a result is opened, the focus belongs to the page it leads to.
  const left = useRef(false);
  const change = (next: boolean, details?: { reason: string; cancel: () => void }) => {
    if (!next && details?.reason === "escape-key" && clear.current()) { details.cancel(); return; }
    onOpenChange(next);
  };
  const finalFocus = () => !left.current;
  const title = tr("Search icons and docs", "搜索图标和文档");
  const panel = <SearchPanel phone={phone} mac={mac} input={input} clear={clear} left={left} onClose={() => onOpenChange(false)} />;
  if (phone) {
    return (
      <Drawer open={open} onOpenChange={change}>
        <DrawerContent initialFocus={input} finalFocus={finalFocus} backdrop={false} className="h-[calc(100dvh-2.5rem+3rem)]" showCloseButton={false}>
          <DrawerTitle className="sr-only">{title}</DrawerTitle>
          {panel}
        </DrawerContent>
      </Drawer>
    );
  }
  return (
    <Dialog open={open} onOpenChange={change}>
      {/* One height whatever it finds, so it doesn't grow and shrink under the typing. */}
      <DialogContent
        initialFocus={input}
        finalFocus={finalFocus}
        showCloseButton={false}
        backdrop={false}
        className="top-[clamp(3rem,12vh,8rem)] flex h-[min(30rem,calc(100dvh-clamp(3rem,12vh,8rem)-2rem))] translate-y-0 flex-col gap-0 overflow-hidden p-0 shadow-2xl sm:max-w-[min(35rem,calc(100%-2rem))]"
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>
        {panel}
      </DialogContent>
    </Dialog>
  );
}

type Scope = "icons" | "docs";
type IconItem = { type: "icon"; key: string; href: string; meta: IconMeta; name: string };
type DocItem = { type: "doc"; key: string; href: string; doc: DocResult & { english?: boolean } };
/** A line under the icons: a link to all of them, or without an address, the rest of what was found. */
type MoreItem = { type: "more"; key: string; href?: string; label: string };
type Item = IconItem | DocItem | MoreItem;
type Group = { id: string; label: string; icons?: IconItem[]; rows?: (DocItem | MoreItem)[]; clearable?: boolean };
/** The picked result. `by` says how it was picked: the first one is picked by itself as results come in. */
type Picked = { key: string; view: string; by: "keys" | "pointer"; col: number };

/** The pages offered before anything is typed. */
const STARTERS = ["/docs/", "/docs/react/", "/docs/guides/styles/", "/docs/customize/", "/docs/guides/button-hover/", "/skill/"];
const COLS = { phone: 4, wide: 5 };
/** The most icons listed at once. */
const MOST = 300;

/** A small button in words, whose text ends level with what is above and below it. */
const textButton = "tap relative -me-1.5 rounded-control px-1.5 py-0.5 text-caption text-muted-foreground transition-colors hover:bg-muted hover:text-foreground";

/** An icon's name as the icon browser shows it: in the page's language, or as it is imported on English pages. */
const nameOf = (meta: IconMeta, keywords: KeywordIndex, locale: Locale) => (locale === "en" ? undefined : localName(meta, keywords, locale)) ?? meta.name;

function SearchPanel({ phone, mac, input, clear, left, onClose }: { phone: boolean; mac: boolean; input: RefObject<HTMLInputElement | null>; clear: RefObject<() => boolean>; left: RefObject<boolean>; onClose: () => void }) {
  const tr = useTr();
  const loc = useLocalize();
  const locale = useLocale();
  const path = usePathname() ?? "/";
  const [{ style }] = usePrefs();
  const [q, setQ] = useState("");
  const [scope, setScope] = useState<Scope | null>(null);
  const [recent, setRecent] = useState(readRecent);
  const [picked, setPicked] = useState<Picked | null>(null);
  const { data, failed, retry } = useSearchData(locale, style, phone);
  const query = useDeferredValue(q).trim();
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  const cols = phone ? COLS.phone : COLS.wide;

  useEffect(() => { left.current = false; }, [left]);
  useEffect(() => {
    clear.current = () => {
      if (!q && !scope) return false;
      if (q) setQ(""); else setScope(null);
      return true;
    };
    return () => { clear.current = () => false; };
  }, [clear, q, scope]);

  const foundIcons = useMemo(() => (data && query ? searchIcons(data.icons, query, data.iconWords) : []), [data, query]);
  const foundDocs = useDocResults(data?.docs, query);
  const onBrowser = localize(path, "en").replace(/\/?$/, "/") === "/icons/";

  const groups = useMemo((): Group[] => {
    if (!data) return [];
    const styled = (s: string | undefined) => (s && s !== "layered" ? s : undefined);
    const iconItem = (meta: IconMeta): IconItem => {
      const ownPage = hasIconPages(locale) && data.pages.has(meta.name);
      const params = new URLSearchParams({ ...(styled(meta.style) && { style: meta.style! }), ...(!ownPage && { icon: meta.name }) }).toString();
      return { type: "icon", key: `icon:${meta.name}`, meta, name: nameOf(meta, data.keywords, locale), href: `${loc(ownPage ? `/icons/${meta.name}/` : "/icons/")}${params && `?${params}`}` };
    };
    const docItem = (doc: DocItem["doc"]): DocItem => ({ type: "doc", key: `doc:${doc.href}`, href: loc(doc.href), doc });
    const icons = tr("Icons", "图标"), docs = tr("Docs", "文档");
    const pages = data.docs.docs.map((d) => d.page);

    if (query) {
      const shown = foundIcons.slice(0, scope ? MOST : cols * 2).map(iconItem);
      const iconGroup: Group[] = shown.length && scope !== "docs"
        ? [{ id: "icons", label: icons, icons: shown, rows: !scope && foundIcons.length > shown.length ? [{ type: "more", key: "more", label: tr("View all {count} icons", "查看全部 {count} 个图标", { count: foundIcons.length }) }] : [] }]
        : [];
      const full = foundDocs.filter((d) => d.complete);
      const matches = full.length ? full.slice(0, scope ? undefined : 8) : iconGroup.length ? [] : foundDocs.slice(0, 5);
      const docGroup: Group[] = matches.length && scope !== "icons" ? [{ id: "docs", label: docs, rows: matches.map(docItem) }] : [];
      // A query that begins a page's name is after that page, unless an icon goes by exactly that name.
      const asked = fold(query);
      const named = query.length > 2 && matches.length > 0 && fold(matches[0].title.map((p) => p.text).join("")).startsWith(asked) && foundIcons[0]?.name !== asked;
      return named ? [...docGroup, ...iconGroup] : [...iconGroup, ...docGroup];
    }

    const fresh = data.icons.filter((i) => i.new && !i.base);
    const newIcons: Group[] = [{ id: "new", label: fresh.length ? tr("New icons", "新增图标") : icons, icons: fresh.slice(0, scope ? MOST : cols * 2).map(iconItem), rows: [{ type: "more", key: "more", label: tr("Browse icons", "浏览图标"), href: loc("/icons/") }] }];
    if (scope === "icons") return newIcons;
    if (scope === "docs") {
      const byGroup = new Map<string, DocItem[]>();
      for (const page of pages) byGroup.set(page.group, [...(byGroup.get(page.group) ?? []), docItem(plainDoc(page))]);
      return [...byGroup].map(([label, rows]) => ({ id: `docs-${label}`, label, rows }));
    }
    const byName = new Map(data.icons.map((i) => [i.name, i]));
    const pageOf = (href: string) => pages.filter((p) => p.href === href);
    const again: Group = {
      id: "recent",
      label: tr("Recent", "最近打开"),
      clearable: true,
      icons: recent.flatMap((k) => (k.startsWith("icon:") ? (byName.get(k.slice(5)) ?? []) : [])).slice(0, cols).map(iconItem),
      rows: recent.flatMap((k) => (k.startsWith("doc:") ? pageOf(k.slice(4)) : [])).slice(0, 4).map((p) => docItem(plainDoc(p))),
    };
    const seen = new Set([...again.icons!, ...again.rows!].map((i) => i.key));
    return [
      ...(seen.size ? [again] : []),
      ...newIcons.map((g) => ({ ...g, icons: g.icons!.filter((i) => !seen.has(i.key)) })),
      { id: "docs", label: docs, rows: STARTERS.flatMap(pageOf).map((p) => docItem(plainDoc(p))).filter((i) => !seen.has(i.key)) },
    ];
  }, [data, query, foundIcons, foundDocs, scope, recent, cols, locale, loc, tr]);

  // The results as the arrow keys see them: each line of icons is a row, and so is every other result.
  const rows = useMemo(() => groups.flatMap((g): Item[][] => [
    ...Array.from({ length: Math.ceil((g.icons?.length ?? 0) / cols) }, (_, i) => g.icons!.slice(i * cols, (i + 1) * cols)),
    ...(g.rows ?? []).map((r) => [r]),
  ]), [groups, cols]);
  // A pick holds for the results it was made in. In new ones the first is picked, so Enter opens it.
  const view = `${scope}|${query}`;
  const mine = picked?.view === view && rows.some((r) => r.some((i) => i.key === picked.key)) ? picked : null;
  const current = mine?.key ?? (query ? rows[0]?.[0].key : undefined);
  const optionId = (key: string) => `${id}-${key}`;
  const moveTo = (key: string, by: Picked["by"], col: number) => setPicked({ key, view, by, col });

  useEffect(() => { list.current?.scrollTo({ top: 0 }); }, [view]);

  // Search analytics: one event per settled query, as in the icon browser.
  const total = foundIcons.length + foundDocs.filter((d) => d.complete).length;
  useEffect(() => {
    if (query.length < 2 || !data) return;
    const timer = setTimeout(() => track(total ? "search" : "search_empty", { q: query.toLowerCase().slice(0, 40), results: total, place: "window" }), 1200);
    return () => clearTimeout(timer);
  }, [query, total, data]);

  const move = (row: number, col: number, wanted = col) => {
    const target = rows[row]?.[Math.min(col, rows[row].length - 1)];
    if (!target) return;
    moveTo(target.key, "keys", wanted);
    document.getElementById(optionId(target.key))?.scrollIntoView({ block: "nearest" });
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    const row = rows.findIndex((r) => r.some((i) => i.key === current));
    const col = row < 0 ? -1 : rows[row].findIndex((i) => i.key === current);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!rows.length) return;
      e.preventDefault();
      const next = row < 0 ? (e.key === "ArrowDown" ? 0 : rows.length - 1) : (row + (e.key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length;
      move(next, mine?.by === "keys" ? mine.col : Math.max(col, 0));
    } else if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && mine?.by === "keys" && rows[row].length > 1 && !e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      const forward = (e.key === "ArrowRight") !== (getComputedStyle(e.currentTarget).direction === "rtl");
      const next = col + (forward ? 1 : -1);
      if (next >= 0 && next < rows[row].length) move(row, next);
    } else if (e.key === "Enter" && current) {
      e.preventDefault();
      const link = document.getElementById(optionId(current));
      if (!link) return;
      if ((e.metaKey || e.ctrlKey) && link instanceof HTMLAnchorElement) { remember(rows[row][col]); window.open(link.href, "_blank", "noopener"); }
      else link.click();
    } else if (e.key === "Backspace" && !q && scope) setScope(null);
  };

  const remember = (item: Item) => {
    if (item.type === "icon") { rememberRecent(`icon:${item.meta.name}`); track("icon_open", { icon: item.meta.name }); }
    if (item.type === "doc") rememberRecent(`doc:${item.doc.href}`);
  };
  const open = (e: MouseEvent, item: Item) => {
    if (item.type === "more" && !item.href) { setScope("icons"); input.current?.focus(); return; }
    remember(item);
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    left.current = true;
    if (item.type === "doc" && (item.doc.heading || item.doc.words.length)) showPassage({ path: item.href, heading: item.doc.heading, words: item.doc.words });
    // On the icon browser's own page, the icon opens in place.
    if (item.type === "icon" && onBrowser) {
      e.preventDefault();
      requestBrowse({ style: item.meta.style ?? "layered", icon: item.meta.name });
    }
    onClose();
  };
  const option = (item: Item) => ({
    id: optionId(item.key),
    role: "option",
    "aria-selected": item.key === current,
    tabIndex: -1,
    // The icon browser handles its own icons, so the page's loading bar stays away.
    "data-in-page": item.type === "icon" && onBrowser ? "" : undefined,
    onClick: (e: MouseEvent) => open(e, item),
    // Only a pointer that moves picks, not one the list scrolls under.
    onPointerMove: () => { if (mine?.key !== item.key || mine.by !== "pointer") moveTo(item.key, "pointer", 0); },
  });

  // The press leaves the focus in the field, so a phone keeps its keyboard up.
  const clearing = { onMouseDown: (e: MouseEvent) => e.preventDefault(), onClick: () => { setQ(""); input.current?.focus(); } };

  const waiting = !data && !failed;
  const empty = Boolean(data && query && !rows.length);
  const scopes: { id: Scope; label: string }[] = [{ id: "icons", label: tr("Icons", "图标") }, { id: "docs", label: tr("Docs", "文档") }];
  return (
    <>
      <div className={cn("flex shrink-0 items-center", phone ? "gap-3 px-4 pt-5 pb-2.5" : "border-b px-4.5")}>
        {/* On a phone the field has a box, with the way out beside it. */}
        <div className={cn("flex min-w-0 flex-1 items-center gap-3", phone ? "h-10 rounded-lg border border-input-edge bg-input-fill ps-3 shadow-(--control-field-shadow)" : "h-11.5")}>
          <SearchIcon className="size-[18px] shrink-0 text-muted-foreground" />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKeyDown}
            role="combobox"
            aria-expanded={rows.length > 0}
            aria-controls={`${id}-list`}
            aria-activedescendant={current && optionId(current)}
            aria-autocomplete="list"
            aria-label={tr("Search icons and docs", "搜索图标和文档")}
            placeholder={scope === "icons" ? tr("Search icons", "搜索图标") : scope === "docs" ? tr("Search docs", "搜索文档") : tr("Search icons and docs", "搜索图标和文档")}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="go"
            className="h-full min-w-0 flex-1 bg-transparent text-body outline-none placeholder:text-muted-foreground"
          />
          {q && (
            <button type="button" aria-label={tr("Clear", "清除")} {...clearing} className={cn("group/clear tap relative -ms-3 grid h-full w-10 shrink-0 place-items-center text-muted-foreground", !phone && "-me-3")}>
              {/* Faded as a whole: a clear colour would show darker where its line lies over its fill. */}
              <CircleXFillIcon className="size-4 opacity-50 transition-opacity group-hover/clear:opacity-100" />
            </button>
          )}
        </div>
        {phone && <button type="button" onClick={onClose} className="tap relative shrink-0 text-control text-foreground">{tr("Cancel", "取消")}</button>}
      </div>
      {/* The line parts the field from what is under it. On a phone the field's own box does, and the line is under the tabs. */}
      <div className={cn("shrink-0", phone ? "border-b px-4 pb-2.5" : "px-2 pt-2")}>
        {/* All as wide as the longest label. */}
        <div role="group" aria-label={tr("Search in", "搜索范围")} className="grid w-fit auto-cols-fr grid-flow-col gap-1">
          {[{ id: null, label: tr("All", "全部") }, ...scopes].map((s) => (
            // A press leaves the focus in the field, so typing carries on.
            <button key={s.id ?? "all"} type="button" aria-pressed={scope === s.id} onMouseDown={(e) => e.preventDefault()} onClick={() => setScope(s.id)} className={cn(chip({ active: scope === s.id }), "justify-center")}>{s.label}</button>
          ))}
        </div>
      </div>
      <ScrollArea
        ref={list}
        id={`${id}-list`}
        role="listbox"
        aria-label={tr("Search icons and docs", "搜索图标和文档")}
        aria-busy={waiting}
        className="flex-1"
        viewClassName="flex-1 overscroll-contain scroll-py-12 px-2 pt-1 pb-3"
      >
        {waiting && <Waiting cols={cols} />}
        {failed && !data && (
          <Message title={tr("The search could not be loaded.", "搜索未能加载。")}>
            <button type="button" onClick={retry} className={cn("tap relative", textLink)}>{tr("Try again", "重试")}</button>
          </Message>
        )}
        {empty && (
          <Message title={tr("No results for “{query}”", "未找到与“{query}”相关的结果", { query })}>
            {scope && <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => setScope(null)} className={cn("tap relative", textLink)}>{tr("Search icons and docs", "搜索图标和文档")}</button>}
            {scope !== "docs" && <a href={requestUrl(query)} target="_blank" rel="noreferrer" onClick={() => track("request_icon", { q: query })} className={cn("tap relative", textLink)}>{tr("Request this icon", "申请此图标")}</a>}
          </Message>
        )}
        {groups.map((g) => (
          <div key={g.id} role="group" aria-labelledby={`${id}-${g.id}`} className="not-first:mt-3">
            <div className={cn("flex h-9 items-center justify-between", phone ? "px-2" : "px-2.5")}>
              <p id={`${id}-${g.id}`} className="text-caption text-muted-foreground">{g.label}</p>
              {g.clearable && <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { clearRecent(); setRecent([]); }} className={textButton}>{tr("Clear", "清除")}</button>}
            </div>
            {Boolean(g.icons?.length) && (
              <div className="grid gap-1.5 pb-1" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
                {g.icons!.map((item) => (
                  <IntentLink key={item.key} href={item.href} {...option(item)} data-tip={item.name} className={cn("grid content-center justify-items-center gap-2.5 rounded-control px-1.5 pt-3.5 pb-2.5 outline-none", item.key === current && "bg-muted")}>
                    <SearchIconImage meta={item.meta} size={32} playing={mine?.key === item.key} />
                    <span data-name className="max-w-full truncate text-caption text-muted-foreground">{item.name}</span>
                  </IntentLink>
                ))}
              </div>
            )}
            {g.rows?.map((item) => {
              const picked = item.key === current;
              const row = { ...option(item), className: cn("flex w-full items-center gap-3 rounded-control text-start outline-none", phone ? "px-2" : "px-2.5", item.type === "doc" ? (phone ? "py-2" : "py-1.5") : phone ? "h-10" : "h-9", picked && "bg-muted") };
              const content = item.type === "doc" ? <DocRow doc={item.doc} picked={picked} line={!phone} /> : <MoreRow label={item.label} picked={picked} />;
              return item.href ? <IntentLink key={item.key} href={item.href} {...row}>{content}</IntentLink> : <button key={item.key} type="button" {...row}>{content}</button>;
            })}
          </div>
        ))}
      </ScrollArea>
      <p role="status" className="sr-only">{query && data ? tr("{count} results", "{count} 个结果", { count: total }) : ""}</p>
      {!phone && (
        <div aria-hidden className="flex h-10 shrink-0 items-center gap-4 border-t px-4.5 text-caption text-muted-foreground">
          <span className="flex items-center gap-1.5"><KbdGroup><Key icon={ArrowUpIcon} /><Key icon={ArrowDownIcon} /></KbdGroup>{tr("Move", "选择")}</span>
          <span className="flex items-center gap-1.5"><Key icon={EnterKeyIcon} />{tr("Open", "打开")}</span>
          <span className="flex items-center gap-1.5"><KbdGroup>{mac ? <Key icon={CommandIcon} /> : <Kbd>Ctrl</Kbd>}<Key icon={EnterKeyIcon} /></KbdGroup>{tr("New tab", "新标签页")}</span>
          <button type="button" tabIndex={-1} onClick={onClose} className="ms-auto flex items-center gap-1.5 transition-colors hover:text-foreground"><Kbd>esc</Kbd>{tr("Close", "关闭")}</button>
        </div>
      )}
    </>
  );
}

const Marked = ({ parts }: { parts: Part[] }) => parts.map((p, i) => (p.hit ? <mark key={i} className="rounded-[3px] bg-brand/20 text-foreground dark:bg-brand/35">{p.text}</mark> : p.text));

/** A key with a sign on it, always square. The sign is an icon: as a character it comes from whichever font has it, each at a height and width of its own. */
const Key = ({ icon: Icon, className }: { icon: typeof EnterKeyIcon; className?: string }) => <Kbd className={cn("size-5 px-0", className)}><Icon /></Kbd>;

/** The mark at the end of the picked row. Its place is kept, so nothing moves as the pick does. */
const Enter = ({ shown }: { shown: boolean }) => <Key icon={EnterKeyIcon} className={cn("pointer-coarse:hidden", !shown && "invisible")} />;

/** A passage on one line: only a few words stay before its first match, so the match shows before the line ends. */
const LEAD = 24;
function trimLead(parts: Part[]): Part[] {
  const at = parts.findIndex((p) => p.hit);
  const lead = parts.slice(0, Math.max(at, 0)).map((p) => p.text).join("");
  const size = /[\u2e80-\uffef]/.test(lead) ? LEAD / 2 : LEAD;
  if (lead.length <= size) return parts;
  const tail = lead.slice(-size);
  return [{ text: `…${tail.slice(tail.trimEnd().indexOf(" ") + 1)}` }, ...parts.slice(at)];
}

/** `line`: its passage takes one line, without the heading it is under. */
function DocRow({ doc, picked, line }: { doc: DocItem["doc"]; picked: boolean; line: boolean }) {
  return (
    <>
      <span aria-hidden className={cn("grid size-9 shrink-0 place-items-center rounded-control bg-surface text-muted-foreground", !line && "self-start")}><FileTextIcon className="size-[18px]" /></span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2">
          <span className="truncate text-control font-semibold text-foreground"><Marked parts={doc.title} /></span>
          <span className="shrink-0 text-caption text-muted-foreground">{doc.group}</span>
        </span>
        <span lang={doc.english ? "en" : undefined} className={cn("text-caption text-muted-foreground [overflow-wrap:anywhere]", line ? "line-clamp-1" : "mt-0.5 line-clamp-2")}>
          {doc.heading && !line && <span className="me-1.5 text-foreground">{doc.heading}</span>}
          <Marked parts={line ? trimLead(doc.passage) : doc.passage} />
        </span>
      </span>
      <Enter shown={picked} />
    </>
  );
}

const MoreRow = ({ label, picked }: { label: string; picked: boolean }) => (
  <>
    <span className="flex min-w-0 flex-1 items-center gap-1.5 text-control text-muted-foreground">
      <span className="truncate">{label}</span>
      <ArrowLeftIcon className="size-4 shrink-0 rotate-180 rtl:rotate-0" />
    </span>
    <Enter shown={picked} />
  </>
);

/** What fills the list when there are no results to. */
const Message = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="grid justify-items-center gap-2 px-6 pt-16 text-center text-control text-muted-foreground">
    <p className="max-w-full [overflow-wrap:anywhere]">{title}</p>
    <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-foreground">{children}</div>
  </div>
);

/** The shape of the first results, while the text to search is loading. */
const Waiting = ({ cols }: { cols: number }) => (
  <div aria-hidden className="skeleton relative overflow-hidden [--skeleton-ground:var(--popover)]">
    <div className="flex h-9 items-center px-2.5"><span className="h-3 w-14 rounded-sm bg-skeleton" /></div>
    <div className="grid gap-1.5 pb-4" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
      {Array.from({ length: cols * 2 }, (_, i) => <span key={i} className="h-[5.25rem] rounded-control bg-skeleton" />)}
    </div>
    {Array.from({ length: 4 }, (_, i) => (
      <div key={i} className="flex gap-3 px-2.5 py-2">
        <span className="size-9 rounded-control bg-skeleton" />
        <span className="grid flex-1 content-center gap-2"><span className="h-3 w-2/5 rounded-sm bg-skeleton" /><span className="h-3 w-4/5 rounded-sm bg-skeleton" /></span>
      </div>
    ))}
  </div>
);
