import { Container } from "@/components/kit/layout";
import { PlusIcon } from "@/components/kit/ui-icons";
import { ShowcaseMosaic } from "@/components/showcase-mosaic";
import { buttonVariants } from "@/components/ui/button";
import { SHOWCASE_USERS, showcaseSubmitUrl } from "@/lib/showcase";
import { showcaseIcons } from "@/lib/catalog";
import { pick, type Locale } from "@/lib/i18n";

/** Every project using Kubai Icons, set into a wall of the icons they use. */
export function ShowcasePage({ locale }: { locale: Locale }) {
  const submitLink = (className: string, size: "default" | "xl" = "default") => (
    <a href={showcaseSubmitUrl()} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "outline", size, className })}>
      <PlusIcon data-icon="inline-start" />
      {pick(locale, "Submit a project", "提交项目")}
    </a>
  );

  return (
    <Container className="min-h-[calc(100dvh-var(--header))] pt-page pb-section">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-heading text-title font-semibold">{pick(locale, "Used in production", "这些项目正在使用")}</h1>
        {submitLink("max-sm:hidden")}
      </div>

      <div className="mt-8">
        <ShowcaseMosaic projects={SHOWCASE_USERS} icons={showcaseIcons()} />
      </div>

      <div className="mt-6 sm:hidden">
        {submitLink("w-full", "xl")}
      </div>
    </Container>
  );
}

