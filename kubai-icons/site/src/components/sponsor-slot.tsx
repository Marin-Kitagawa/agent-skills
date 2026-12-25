"use client";
import { PlusIcon, XBrandIcon } from "@/components/kit/ui-icons";
import { quietLink } from "@/components/kit/styles";
import { track } from "@/lib/analytics";
import { asset, SPONSOR, SPONSOR_CARDS_POST, SPONSOR_PLACES, SPONSOR_POST, SPONSORS, withSource, type Sponsor } from "@/lib/site";
import { useLocale, useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";

/** Languages where standard character/word wrapping reads cleaner than CSS `text-pretty` balancing. */
const CJK_LOCALES = new Set(["zh", "zh-hant", "ja", "ko"]);

/** Counts a click on a sponsor place: where it is on the home page, with a card's number from 1, and whose it is, or that it is open. */
const trackOpen = (place: "hero" | `card_${number}`, sponsor: Sponsor | null) => track("sponsor_open", { place, sponsor: sponsor?.name ?? "open" });

/** The paid sponsor as icon, name and one line, or a link to the post about it while the slot is open. */
export function SponsorSlot({ className }: { className?: string }) {
  const tr = useTr();
  const locale = useLocale();
  if (SPONSOR) {
    return (
      // The name and line run as one paragraph, so a second line wraps under the name and the
      // logo stays level with the first line.
      <a href={withSource(SPONSOR.site)} target="_blank" rel="sponsored noopener" onClick={() => trackOpen("hero", SPONSOR)} className={cn("flex w-fit max-w-full items-start gap-2 py-1 pointer-coarse:py-2", quietLink, className)}>
        <img src={asset(SPONSOR.icon)} alt="" width={14} height={14} className="mt-[3px] size-3.5 shrink-0" />
        <span className={cn(!CJK_LOCALES.has(locale) && "text-pretty")}>
          <span className="me-1.5 font-medium text-foreground">{SPONSOR.name}</span>
          {tr(SPONSOR.line.en, SPONSOR.line.zh)}
        </span>
      </a>
    );
  }
  return (
    <a href={SPONSOR_POST} target="_blank" rel="noreferrer" onClick={() => trackOpen("hero", null)} className={cn("flex w-fit items-center gap-2 py-1 pointer-coarse:py-2", quietLink, className)}>
      <span aria-hidden className="size-4 shrink-0 rounded-sm border border-dashed border-current opacity-60" />
      {tr("Your product here", "虚位以待")}
      <span className="flex items-center gap-1 font-medium text-[#5393FF]">
        <XBrandIcon aria-hidden className="size-3 shrink-0" />
        {tr("Message on X", "在 X 上联系")}
      </span>
    </a>
  );
}

/** The home page's sponsor cards: one per place, an open place linking to the post about it. */
export function SponsorCards({ className }: { className?: string }) {
  const tr = useTr();
  const locale = useLocale();
  const places = Array.from({ length: SPONSOR_PLACES }, (_, i) => SPONSORS[i] ?? null);
  const place = "focus-inset flex items-center gap-3.5 bg-background p-panel transition-colors hover:bg-surface";
  return (
    <section className={cn("space-y-2.5", className)}>
      <h2 className="text-control font-medium text-muted-foreground">{tr("Sponsors", "赞助")}</h2>
      <div className="grid gap-px overflow-hidden rounded-panel border bg-border sm:grid-cols-3">
        {places.map((sponsor, i) =>
          sponsor ? (
            <a key={i} href={withSource(sponsor.site)} target="_blank" rel="sponsored noopener" onClick={() => trackOpen(`card_${i + 1}`, sponsor)} className={place}>
              <img src={asset(sponsor.icon)} alt="" width={40} height={40} className="size-10 shrink-0 rounded-lg" />
              <span className="min-w-0 space-y-0.5">
                <span className="block text-body font-medium">{sponsor.name}</span>
                <span className={cn("block text-body text-muted-foreground", !CJK_LOCALES.has(locale) && "text-pretty")}>{tr(sponsor.line.en, sponsor.line.zh)}</span>
              </span>
            </a>
          ) : (
            <a key={i} data-kubai-trigger href={SPONSOR_CARDS_POST} target="_blank" rel="noreferrer" data-tip={tr("Message on X", "在 X 上联系")} onClick={() => trackOpen(`card_${i + 1}`, null)} className={cn("group/place", place)}>
              <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-lg border border-dashed border-muted-foreground/60 text-muted-foreground transition-colors group-hover/place:border-foreground/60 group-hover/place:text-foreground">
                <PlusIcon className="size-4" />
              </span>
              <span className="min-w-0 space-y-0.5">
                <span className="block text-body font-medium">{tr("Your product here", "虚位以待")}</span>
                <span className="block text-body text-muted-foreground">{tr("Promote your product", "推广你的产品")}</span>
              </span>
            </a>
          ),
        )}
      </div>
    </section>
  );
}
