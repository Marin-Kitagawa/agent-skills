"use client";
import { useLayoutEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navItem } from "@/components/kit/styles";
import { ClipTip } from "@/components/kit/clip-tip";
import { Glide } from "@/components/kit/glide";
import { BottomNav, useReadingProgress } from "@/components/kit/bottom-nav";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { useLocalize, useTr } from "@/lib/use-locale";
import { withLearnPages } from "@/learn/pages";
import { DOCS, docLabel } from "@/lib/docs-list";

/** The full docs nav, including framework guides, usage guides and comparisons. */
export function useDocs() {
  return withLearnPages(DOCS);
}

/** A page in the nav: a long title ends in an ellipsis and shows in full in a tooltip. The sheet's rows are taller. */
function NavLink({ href, active, label, sheet }: { href: string; active: boolean; label: string; sheet: boolean }) {
  return <ClipTip label={label} row={<Link href={href} aria-current={active ? "page" : undefined} className={cn(navItem({ active }), sheet && "py-2.5 text-body")} />} />;
}

/** The docs pages in their groups. The wide layout shows them as a sidebar; phones open them from the bottom bar. */
export function DocsNav({ sheet = false }: { sheet?: boolean }) {
  const path = usePathname();
  const tr = useTr();
  const loc = useLocalize();
  const docs = useDocs();
  const current = (href: string) => norm(path ?? "") === norm(loc(href));
  return (
    <nav className={cn("relative isolate", sheet ? "space-y-5" : "space-y-6")}>
      {docs.map((g) => (
        <div key={g.group} className="space-y-1">
          <p className="px-2.5 pb-1 text-control font-semibold text-foreground">{tr(g.group, g.zh)}</p>
          {g.items.map((i) => (
            <NavLink key={i.href} href={loc(i.href)} active={current(i.href)} label={docLabel(i, tr)} sheet={sheet} />
          ))}
        </div>
      ))}
      <Glide still selector="[aria-current=page]" className="rounded-control bg-muted" />
    </nav>
  );
}

/**
 * The wide layout's list beside the article. Both scroll, so only the page has a bar: the list
 * shows its fades and arrows. It keeps its place from page to page, and moves only to bring in a
 * current page that is out of view, such as after a direct link or the pager.
 */
export function DocsSidebar({ className, viewClassName }: { className?: string; viewClassName?: string }) {
  const path = usePathname();
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const view = box.current, item = view?.querySelector("[aria-current=page]");
    if (!view || !item) return;
    const v = view.getBoundingClientRect(), i = item.getBoundingClientRect();
    if (i.top >= v.top && i.bottom <= v.bottom) return;
    view.scrollTop += i.top + i.height / 2 - (v.top + v.height / 2);
  }, [path]);
  return <ScrollArea ref={box} bar={false} arrows="plain" className={className} viewClassName={viewClassName}><DocsNav /></ScrollArea>;
}

/** The phone layout's docs navigation: the current page and how far through it the reader is. */
export function DocsBottomNav() {
  const path = usePathname();
  const tr = useTr();
  const loc = useLocalize();
  const page = useDocs().flatMap((g) => g.items).find((i) => norm(path ?? "") === norm(loc(i.href)));
  const progress = useReadingProgress("#docs-content", path);
  return (
    <BottomNav className="md:hidden" title={tr("Docs", "文档")} label={page ? docLabel(page, tr) : tr("Docs", "文档")} progress={progress}>
      <DocsNav sheet />
    </BottomNav>
  );
}

const norm = (p: string) => p.replace(/\/$/, "") || "/";
