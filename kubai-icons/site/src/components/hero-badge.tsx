"use client";
import Link from "next/link";
import { Sparkles } from "kubai-icons-react/line";
import { ChevronRightIcon } from "@/components/kit/ui-icons";
import { cn } from "@/lib/utils";
import { useLocalize, useTr } from "@/lib/use-locale";

/** The soft pill above the home page headline: a way to the skill. */
export function SkillBadge({ className }: { className?: string }) {
  const tr = useTr();
  const loc = useLocalize();
  return (
    <Link href={loc("/skill/")} className={cn("group tap relative inline-flex h-7 w-fit items-center gap-1.5 rounded-pill bg-muted/70 pe-1.5 ps-2.5 text-caption font-medium whitespace-nowrap text-muted-foreground transition-colors hover:bg-muted hover:text-foreground", className)}>
      <Sparkles size={14} color="currentColor" trigger="parent" />
      {tr("Nothing fits? Draw your own with the skill", "没有满意的？用配套 Skill 自己画")}
      <ChevronRightIcon className="-ms-1 size-4 rtl:rotate-180 transition-[translate] duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 motion-reduce:transition-none" />
    </Link>
  );
}

/** The line under the headline. The words in square brackets link to the licence and name it on hover;
 * on phones they are plain text. */
export function HeroIntro({ className }: { className?: string }) {
  const tr = useTr();
  const loc = useLocalize();
  const [before, license, after] = tr(
    "[Open-source] animated SVG icons in layered, two-tone, and line styles.",
    "[开源]动态 SVG 图标，三种风格，每个图标都有专属动效",
  ).split(/[[\]]/);
  return (
    <p className={className}>
      {before}
      <Link href={loc("/license/")} data-tip={tr("MIT license", "MIT 协议")} className="transition-colors hover:text-foreground max-sm:pointer-events-none">
        {license}
      </Link>
      {after}
    </p>
  );
}
