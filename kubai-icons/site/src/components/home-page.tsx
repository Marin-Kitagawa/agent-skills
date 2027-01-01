import Link from "next/link";
import { ChevronRightIcon } from "@/components/kit/ui-icons";
import { FollowButton } from "@/components/follow-button";
import { JsonLd } from "@/components/json-ld";
import { SkillPrompt } from "@/components/skill-prompt";
import { absolute, HOME_DESCRIPTION, HOME_DESCRIPTION_ZH, SITE_NAME } from "@/lib/seo";
import { localize, pick, type Locale } from "@/lib/i18n";
import { AUTHOR, MODULE_DEMO, REPO } from "@/lib/site";
import { buttonVariants } from "@/components/ui/button";
import { InstallTabs } from "@/components/install-tabs";
import { HeroStats } from "@/components/hero-stats";
import { AgentGuide } from "@/components/agent-guide";
import { Container } from "@/components/kit/layout";
import { HeroWall } from "@/components/hero-wall";
import { HeroIntro, SkillBadge } from "@/components/hero-badge";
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
            programmingLanguage: ["JavaScript", "TypeScript", "Swift", "Dart", "Rust", "Go"],
            license: "https://opensource.org/license/mit",
            author: { "@type": "Person", name: AUTHOR.name, url: AUTHOR.x },
          },
        ]}
      />
      {/* On wide screens the first view holds the hero, a third of the way down the free space, and the projects at the bottom. */}
      <div className="lg:grid lg:min-h-[calc(100svh-var(--header))] lg:grid-cols-1 lg:grid-rows-[1fr_auto_2fr_auto]">
        <section className="grid gap-x-8 gap-y-12 py-section lg:row-start-2 lg:grid-cols-2 lg:items-center lg:py-5">
          {/* min-w-0: a long install line (the Swift package URL) truncates instead of widening the column. */}
          <div className="min-w-0 space-y-7">
            <div className="space-y-4">
              <SkillBadge className="rise-in" />
              <HeroHeadline className="rise-in font-heading text-display font-semibold [--i:1]" />
              <HeroIntro className="rise-in max-w-xl text-body text-muted-foreground text-pretty [--i:2]" />
            </div>
            {/* Tighter on a phone, so the three buttons share one line where the labels allow. */}
            <div className="rise-in flex flex-wrap gap-3 max-sm:gap-2 [--i:3]">
              <Link href={localize("/icons/", locale)} className={buttonVariants({ size: "xl", className: "max-sm:flex-1 max-sm:px-2.5" })}>
                {pick(locale, "Browse icons", "浏览图标")}
                <ChevronRightIcon data-icon="inline-end" className="max-[399px]:hidden rtl:rotate-180 transition-[translate] duration-200 group-hover/button:translate-x-0.5 rtl:group-hover/button:-translate-x-0.5 motion-reduce:transition-none" />
              </Link>
              <AgentGuide className="max-sm:flex-1 max-sm:px-2.5" />
              <FollowButton />
            </div>
            <div className="rise-in w-fit max-w-full space-y-6 [--i:4]">
              <InstallTabs />
              {/* The sponsor and the figures sit close, as one group, with more room on a phone, where the sponsor's line wraps. */}
              <div className="space-y-6 sm:space-y-4">
                <SponsorSlot />
                <HeroStats icons={iconCount() + duotoneCount() + lineCount()} />
              </div>
            </div>
          </div>
          <HeroWall />
        </section>

        <FeaturedShowcase className="pb-8 lg:row-start-4 lg:pb-6" />
      </div>
      {/* The styles and the features read as one group; the wider gaps set the sponsors and the skill apart. */}
      {/* On a phone the sponsor cards come right after the projects; wider screens show them below the feature cards. */}
      <SponsorCards className="reveal sm:hidden" />
      <StyleBand className="reveal mt-10 lg:mt-18" />
      <FeatureCards className="reveal mt-6" moduleBytes={{ layered: moduleBytes(MODULE_DEMO), duotone: moduleBytes(MODULE_DEMO, "duotone"), line: moduleBytes(MODULE_DEMO, "line") }} />
      <SponsorCards className="reveal mt-12 max-sm:hidden" />
      <SkillPrompt className="reveal mt-12" />
    </Container>
  );
}
