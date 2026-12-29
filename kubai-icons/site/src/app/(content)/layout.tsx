import { DocsFooter } from "@/components/docs/docs-footer";
import { DocsBottomNav, DocsSidebar } from "@/components/docs/docs-nav";
import { Container } from "@/components/kit/layout";
import { PageFade } from "@/components/kit/page-fade";

// Docs, Skill and License share this frame, so moving between them changes only the
// article. The minimum height keeps the footer below the fold on short pages. Phones get
// the page list from a bar at the bottom of the screen instead of the sidebar.
export default function ContentLayout({ children }: { children: React.ReactNode }) {
  return (
    <Container className="min-h-[calc(100dvh-var(--header))] pt-8 md:grid md:grid-cols-[200px_1fr] md:content-start md:gap-10 md:pt-10">
      {/* The list scrolls from the header to just above the bottom of the window; its padding lines the first group up with the title. */}
      <aside className="sticky top-header -mt-10 min-w-0 self-start max-md:hidden">
        <DocsSidebar className="max-h-[calc(100dvh-var(--header)-0.75rem)]" viewClassName="py-10" />
      </aside>
      <div id="docs-content" className="min-w-0"><PageFade>{children}<DocsFooter /></PageFade></div>
      <DocsBottomNav />
    </Container>
  );
}
