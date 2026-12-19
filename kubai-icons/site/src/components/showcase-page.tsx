import { Container } from "@/components/kit/layout";
import { PlusIcon } from "@/components/kit/ui-icons";
import { ShowcaseMosaic } from "@/components/showcase-mosaic";
import { buttonVariants } from "@/components/ui/button";
import { SHOWCASE_USERS, showcaseSubmitUrl } from "@/lib/showcase";
import { showcaseIcons } from "@/lib/catalog";
import { pick, type Locale } from "@/lib/i18n";

/** Every project using Kubai Icons, set into a wall of the icons they use. */
export function ShowcasePage({ locale }: { locale: Locale }) {
  return (
    <Container className="min-h-[calc(100dvh-var(--header))] pt-10 pb-section">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-heading text-title font-semibold">{pick(locale, "Trusted by projects", "深受这些项目信赖")}</h1>
        <a href={showcaseSubmitUrl()} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "outline" })}>
          <PlusIcon data-icon="inline-start" />
          {pick(locale, "Submit a project", "提交项目")}
        </a>
      </div>

      <div className="mt-8">
        <ShowcaseMosaic projects={SHOWCASE_USERS} icons={showcaseIcons()} />
      </div>
    </Container>
  );
}

