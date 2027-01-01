"use client";
import { BadgeVerifiedFillIcon, XBrandIcon } from "@/components/kit/ui-icons";
import { heading } from "@/components/kit/styles";
import { buttonVariants } from "@/components/ui/button";
import { PreviewCard, PreviewCardContent, PreviewCardTrigger } from "@/components/ui/preview-card";
import { track } from "@/lib/analytics";
import { asset, AUTHOR } from "@/lib/site";
import { useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";

const HANDLE = `@${AUTHOR.name.toLowerCase()}`;

/** The home page's link to the author's X profile, with a card about the author on hover. */
export function FollowButton() {
  const tr = useTr();
  return (
    <PreviewCard>
      <PreviewCardTrigger
        delay={150}
        closeDelay={150}
        href={AUTHOR.x}
        target="_blank"
        rel="noreferrer"
        onClick={() => track("author_x_open", { place: "home" })}
        aria-label={`${tr("Follow", "关注")} ${HANDLE}`}
        className={buttonVariants({ size: "icon-xl", variant: "outline" })}
      >
        <XBrandIcon className="size-4 transition-[scale] duration-200 group-hover/button:scale-115 motion-reduce:transition-none" />
      </PreviewCardTrigger>
      <PreviewCardContent className="flex w-fit items-center gap-3 pe-6">
        {/* The ring marks the picture's edge, which is as light as the card at its top. */}
        <img src={asset("/author.webp")} alt="" width={48} height={48} className="size-12 shrink-0 rounded-full ring-1 ring-float-edge" />
        <div className="min-w-0">
          <p className={cn(heading, "flex items-center gap-1")}>{tr("Kubai", "枯白 Kubai")}<BadgeVerifiedFillIcon role="img" aria-hidden={undefined} aria-label={tr("Verified", "已认证")} className="size-4 text-[#1d9bf0]" /></p>
          <p dir="ltr" className="text-muted-foreground rtl:text-right">{HANDLE}</p>
        </div>
      </PreviewCardContent>
    </PreviewCard>
  );
}
