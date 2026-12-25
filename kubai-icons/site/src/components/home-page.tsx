import Link from "next/link";
import { ChevronRightIcon, XBrandIcon } from "@/components/kit/ui-icons";
import { AuthorLink } from "@/components/author-link";
import { JsonLd } from "@/components/json-ld";
import { SkillPrompt } from "@/components/skill-prompt";
import { absolute, HOME_DESCRIPTION, HOME_DESCRIPTION_ZH, SITE_NAME } from "@/lib/seo";
import { localize, pick, type Locale } from "@/lib/i18n";
import { AUTHOR, authorName, MODULE_DEMO, REPO } from "@/lib/site";
import { buttonVariants } from "@/components/ui/button";
import { InstallTabs } from "@/components/install-tabs";
import { NpmDownloads } from "@/components/npm-downloads";
import { AgentGuide } from "@/components/agent-guide";
import { Container } from "@/components/kit/layout";
import { HeroWall } from "@/components/hero-wall";
import { HeroBadge, LicenseBadge, LicenseNote } from "@/components/hero-badge";
import { StyleBand } from "@/components/style-band";
import { HeroHeadline } from "@/components/hero-headline";
import { FeatureCards } from "@/components/feature-cards";
import { FeaturedShowcase } from "@/components/showcase-wall";
import { SponsorCards, SponsorSlot } from "@/components/sponsor-slot";
import { duotoneCount, iconCount, lineCount, moduleBytes } from "@/lib/catalog";

/** The home page, in either language. */
export function HomePage({ locale }: { locale: Locale }) {
  return (
    <Container>
      <JsonLd
        data={[
          { "@context": "https://schema.org", "@type": "WebSite", name: SITE_NAME, url: absolute(localize("/", locale)) },
          {
            "@context": "https://schema.org",
            "@type": "SoftwareSourceCode",
            name: SITE_NAME,
            description: pick(locale, HOME_DESCRIPTION, HOME_DESCRIPTION_ZH),
            url: absolute(localize("/", locale)),
            codeRepository: REPO,
            programmingLanguage: ["JavaScript", "TypeScript", "Swift", "Go"],
            license: "https://opensource.org/license/mit",
            author: { "@type": "Person", name: AUTHOR.name, url: AUTHOR.x },
          },
        ]}
      />
      <div className="lg:flex lg:min-h-[calc(100svh-var(--header))] lg:flex-col lg:justify-between">
        <section className="grid gap-12 py-section lg:my-auto lg:grid-cols-[1.05fr_1fr] lg:items-center lg:py-5">
          {/* min-w-0: a long install line (the Swift package URL) truncates instead of widening the column. */}
          <div className="min-w-0 space-y-7">
            <div className="space-y-4">
              <div className="rise-in flex flex-wrap gap-2"><HeroBadge count={iconCount() + duotoneCount() + lineCount()} /><LicenseBadge className="max-sm:hidden" /></div>
              <HeroHeadline className="rise-in font-heading text-display font-semibold [--i:1]" />
              <p className="rise-in max-w-xl text-lead text-muted-foreground text-pretty [--i:2]">
                {pick(locale, "Open-source animated SVG icons in layered, two-tone, and line styles.", "开源动态 SVG 图标，三种风格，每个图标都有专属动效")}
              </p>
            </div>
            <div className="rise-in flex flex-wrap gap-3 [--i:3]">
              <Link href={localize("/icons/", locale)} className={buttonVariants({ size: "xl", className: "max-sm:flex-1" })}>
                {pick(locale, "Browse icons", "浏览图标")}
                <ChevronRightIcon data-icon="inline-end" className="rtl:rotate-180 transition-[translate] duration-200 group-hover/button:translate-x-0.5 rtl:group-hover/button:-translate-x-0.5 motion-reduce:transition-none" />
              </Link>
              <AgentGuide className="max-sm:flex-1" />
              <Link href={localize("/docs/", locale)} className={buttonVariants({ size: "xl", variant: "ghost", className: "px-3 text-muted-foreground max-sm:hidden" })}>{pick(locale, "Docs", "文档")}</Link>
            </div>
            <div className="rise-in space-y-2.5 [--i:4]">
              <InstallTabs />
              <NpmDownloads className="text-control" />
              {/* On a phone the licence moves here from beside the badge, to keep the top to one pill. */}
              <LicenseNote className="text-control sm:hidden" />
            </div>
            <p className="rise-in flex items-center gap-1.5 text-control text-muted-foreground [--i:5]">
              {pick(locale, "Designed by", "设计师")}
              <AuthorLink place="home" className="tap relative inline-flex items-center gap-1 font-medium text-foreground underline-offset-4 hover:underline">
                <XBrandIcon className="size-3.5" aria-hidden />{authorName(locale)}
              </AuthorLink>
            </p>
            <div className="rise-in flex flex-col gap-1 text-control [--i:5]">
              <span className="text-control font-medium text-muted-foreground">{pick(locale, "Special sponsor", "特别赞助")}</span>
              <SponsorSlot />
            </div>
          </div>
          <HeroWall />
        </section>

        <FeaturedShowcase className="pb-8 lg:pb-6" />
      </div>
      {/* On a phone the sponsor cards come right after the projects; wider screens show them below the feature cards. */}
      <SponsorCards className="reveal sm:hidden" />
      <StyleBand className="reveal mt-10 lg:mt-18" />
      <FeatureCards className="reveal mt-6" moduleBytes={{ layered: moduleBytes(MODULE_DEMO), duotone: moduleBytes(MODULE_DEMO, "duotone"), line: moduleBytes(MODULE_DEMO, "line") }} />
      <SponsorCards className="reveal mt-8 max-sm:hidden" />
      <SkillPrompt className="reveal mt-8 rounded-panel px-panel py-5" />
    </Container>
  );
}
