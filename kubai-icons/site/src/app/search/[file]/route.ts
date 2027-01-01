import type { ReactNode } from "react";
import { CONTENT_PAGES } from "@/lib/content-pages";
import { DOCS, docLabel } from "@/lib/docs-list";
import { docOutline } from "@/lib/docs-outline";
import type { DocText, DocsText } from "@/lib/docs-search";
import { loadDocsText } from "@/lib/docs-text";
import { LANGUAGES, loadMessages, pick, type Locale } from "@/lib/i18n";
import { translateTree } from "@/lib/translate-tree";
import { withLearnPages } from "@/learn/pages";

// The text of the docs for the site's search, one file per language: /search/en.json. The search
// window loads the reader's language when it first opens.
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => LANGUAGES.map(({ code }) => ({ file: `${code}.json` }));

/** The page a visitor of that language reads: Simplified Chinese has its own, the others are the English one translated. */
async function pageIn(locale: Locale, slug: string, say: (english: string) => string): Promise<{ page: ReactNode; description: string }> {
  if (locale === "zh") {
    const { default: Page, metadata } = await import(`@/app/zh/(content)/${slug}/page`);
    return { page: Page({ locale }), description: String(metadata.description) };
  }
  const { default: Page, metadata } = CONTENT_PAGES[slug];
  const page = Page({ locale });
  return { page: locale === "en" ? page : translateTree(page, say), description: say(String(metadata.description)) };
}

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const locale = (await params).file.replace(/\.json$/, "") as Locale;
  await loadMessages(locale);
  const text = await loadDocsText(locale);
  const tr = (en: string, zh: string) => pick(locale, en, zh);
  const pages: DocText[] = [];
  for (const group of withLearnPages(DOCS)) {
    for (const item of group.items) {
      const { page, description } = await pageIn(locale, item.href.slice(1, -1), (english) => text[english] ?? english);
      const { lead, sections } = docOutline(page);
      pages.push({ href: item.href, title: docLabel(item, tr), group: tr(group.group, group.zh), summary: lead || description, about: description, sections });
    }
  }
  return Response.json({ lang: locale, pages } satisfies DocsText);
}
