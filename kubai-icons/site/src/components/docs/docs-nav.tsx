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

export const DOCS = [
  { group: "Get started", zh: "入门", items: [
    { href: "/docs/", label: "Introduction", zh: "简介" },
  ] },
  { group: "Packages", zh: "软件包", items: [
    { href: "/docs/react/", label: "React", zh: "React" },
    { href: "/docs/vue/", label: "Vue", zh: "Vue" },
    { href: "/docs/svelte/", label: "Svelte", zh: "Svelte" },
    { href: "/docs/solid/", label: "Solid", zh: "Solid" },
    { href: "/docs/javascript/", label: "JavaScript", zh: "JavaScript" },
    { href: "/docs/static/", label: "Static SVG", zh: "静态 SVG" },
    { href: "/docs/swift/", label: "Swift", zh: "Swift" },
    { href: "/docs/flutter/", label: "Flutter", zh: "Flutter" },
    { href: "/docs/rust/", label: "Rust", zh: "Rust" },
    { href: "/docs/nsh/", label: "NSH", zh: "NSH" },
    { href: "/docs/mygo/", label: "MyGo", zh: "MyGo" },
    { href: "/docs/nsgo/", label: "NSGo", zh: "NSGo" },
    { href: "/docs/community/", label: "Community packages", zh: "社区软件包" },
  ] },
  { group: "Guides", zh: "指南", items: [
    { href: "/docs/customize/", label: "Customization", zh: "自定义" },
    { href: "/docs/performance/", label: "Performance", zh: "性能" },
    { href: "/docs/accessibility/", label: "Accessibility", zh: "无障碍" },
  ] },
  { group: "Contribute", zh: "参与贡献", items: [
    { href: "/docs/design/", label: "Design language", zh: "设计语言" },
    { href: "/docs/contributing/", label: "Contributing", zh: "贡献指南" },
    { href: "/skill/", label: "Kubai Icons skill", zh: "Kubai Icons Skill" },
  ] },
  { group: "Legal", zh: "法律信息", items: [
    { href: "/docs/analytics/", label: "Privacy", zh: "隐私" },
    { href: "/license/", label: "License", zh: "许可证" },
  ] },
];

/** The full docs nav, including framework guides, usage guides and comparisons. */
export function useDocs() {
  return withLearnPages(DOCS);
}

/** "Solid" is also a translated icon style, but the framework name is invariant. */
export function docLabel({ label, zh }: { label: string; zh: string }, tr: ReturnType<typeof useTr>) {
  return label === "Solid" ? label : tr(label, zh);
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
