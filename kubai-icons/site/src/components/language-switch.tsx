"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { CheckIcon, LanguagesIcon } from "@/components/kit/ui-icons";
import { startNavigation } from "@/components/nav-progress";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { languageOf, LANGUAGES, localeOf, localize } from "@/lib/i18n";
import { rememberLanguage } from "@/lib/language-choice";
import { asset } from "@/lib/site";
import { useResetAcrossLg } from "@/lib/use-reset-across-lg";
import { useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";

type LanguageLink = { code: string; name: string; tag: string; current: boolean; href: string; onClick: (e: React.MouseEvent) => void };

/** This page in every language. */
export function useLanguages() {
  const path = usePathname() ?? "/";
  const router = useRouter();
  const locale = localeOf(path);
  const links: LanguageLink[] = LANGUAGES.map(({ code, name, tag }) => {
    const target = localize(path, code);
    return {
      code,
      name,
      tag,
      current: code === locale,
      href: asset(target),
      // Moves within the app, so the header stays in place. The search and the open icon
      // travel with the address, and the reader keeps their place on the page.
      onClick: (e) => {
        rememberLanguage(code);
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        startNavigation();
        router.push((target.includes("?") ? target : target + window.location.search) + window.location.hash, { scroll: false });
      },
    };
  });
  return { current: languageOf(locale).name, links };
}

/** Keeps the document's language and direction right while moving between pages in the app. */
export function DocumentLanguage() {
  const locale = localeOf(usePathname());
  useEffect(() => {
    const { tag, dir } = languageOf(locale);
    document.documentElement.lang = tag;
    document.documentElement.dir = dir ?? "ltr";
  }, [locale]);
  return null;
}

/** One row per language, each a real link so it can open in a new tab. `marked` adds a check to the current one. */
export function LanguageItems({ links, className, marked }: { links: LanguageLink[]; className?: string; marked?: boolean }) {
  return links.map((l) => (
    <DropdownMenuItem key={l.code} render={<a href={l.href} hrefLang={l.tag} lang={l.tag} aria-current={l.current ? "page" : undefined} onClick={l.onClick} />} className={cn("pointer-coarse:min-h-11", className, l.current && "font-medium")}>
      {l.name}
      {marked && l.current && <CheckIcon className="ms-auto text-muted-foreground" />}
    </DropdownMenuItem>
  ));
}

/** A menu of this page in every language. */
export function LanguageSwitch({ className, iconOnly }: { className?: string; iconOnly?: boolean }) {
  const { current, links } = useLanguages();
  const tr = useTr();
  const label = tr("Language", "语言");
  const reset = useResetAcrossLg();
  return (
    <DropdownMenu key={reset}>
      <DropdownMenuTrigger aria-label={label} data-tip={label} className={className}>
        {iconOnly ? <LanguagesIcon className="size-4" /> : current}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-44 p-1.5 [--radius-in-4:calc(var(--radius)-6px*var(--nest))] [--scrollbar-inset:6px]">
        <LanguageItems links={links} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
