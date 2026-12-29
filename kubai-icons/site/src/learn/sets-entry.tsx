"use client";
import { ChevronRightIcon, PageNewTabIcon } from "@/components/kit/ui-icons";
import { navItem } from "@/components/kit/styles";
import { ClipTip } from "@/components/kit/clip-tip";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { hasIconPages } from "@/lib/i18n";
import { asset } from "@/lib/site";
import { useLocale, useLocalize } from "@/lib/use-locale";
import { cn } from "@/lib/utils";
import { setPath, setsPath, type BrowserSet, type SetStyle } from "./set-paths";

/** Shows a row's page button while the pointer is on the row or the button has focus, and always on touch screens. */
const onHover = "focus-visible:opacity-100 group-hover/set:opacity-100 pointer-coarse:opacity-100";

type Props = {
  style: SetStyle;
  sets: BrowserSet[];
  /** The id of the set on show, or "". */
  current: string;
  open: boolean;
  onToggle: () => void;
  /** Opens a set in place; links opened in a new tab still go to the set's page. */
  onPick: (e: React.MouseEvent, id: string) => void;
  /** Extra classes for every row, such as the taller rows of the phone's bottom sheet. */
  rowClassName?: string;
};

/**
 * The icon browser's icon sets for the style on show, English and Chinese only: an entry that
 * opens a list of the sets, in the sidebar and in the phone's category sheet. Picking a set shows it in the grid,
 * the way a category does; the button at the end of its row opens the set's own page
 * in a new tab, as the one on the entry does with the page of all sets.
 */
export function SetsEntry({ style, sets, current, open, onToggle, onPick, rowClassName }: Props) {
  const locale = useLocale();
  const loc = useLocalize();
  if (!hasIconPages(locale) || !sets.length) return null;
  const zh = locale === "zh";
  const label = zh ? "图标合集" : "Icon sets";
  const pageHint = zh ? "在新标签页打开合集页" : "Open set page in a new tab";
  const allHint = zh ? "在新标签页打开全部合集" : "Open all icon sets in a new tab";
  const chevron = <ChevronRightIcon aria-hidden className={cn("size-4 shrink-0 transition-transform rtl:rotate-180", open && "rotate-90 rtl:rotate-90")} />;
  return (
    <>
      <div className="group/set grid grid-cols-[minmax(0,1fr)] items-center *:[grid-area:1/1]">
        <button type="button" aria-expanded={open} onClick={onToggle} className={cn(navItem({ active: false }), "justify-between", current && !open && "text-foreground", rowClassName)}>
          <span className="truncate">{label}</span>
          {chevron}
        </button>
        <PageButton href={asset(loc(setsPath(style)))} hint={allHint} label={allHint} className={cn(onHover, "me-8 opacity-0 pointer-coarse:me-9")} />
      </div>
      {/* The list slides open and closed. While closed it stays in the page but out of reach,
          and no row in it is marked current, so the sidebar's highlight does not land on it. */}
      <div
        inert={!open}
        aria-hidden={!open}
        className={cn("grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}
      >
        <div className="min-h-0 space-y-0.5 overflow-hidden">
          {sets.map((s) => (
            // The row and its page link share one grid cell. The wrapper stays unpositioned, since the
            // sidebar's highlight reads the row's place from the list around it.
            <div key={s.id} className="group/set grid grid-cols-[minmax(0,1fr)] items-center *:[grid-area:1/1]">
              <ClipTip
                label={s.name}
                row={<a href={asset(loc(setPath(style, s.id)))} aria-current={open && current === s.id} onClick={(e) => onPick(e, s.id)} className={cn(navItem({ active: current === s.id }), "ps-6 pe-5.5 pointer-coarse:pe-10", rowClassName)} />}
              />
              <PageButton
                href={asset(loc(setPath(style, s.id)))}
                hint={pageHint}
                label={`${pageHint}${zh ? "：" : ": "}${s.name}`}
                className={cn(onHover, "me-0.5", current !== s.id && "opacity-0")}
              />
            </div>
          ))}
        </div>
      </div>
      <div aria-hidden className="mx-2.5 my-2 border-t" />
    </>
  );
}

/** The small button on a row that opens the row's page in a new tab, so the browser stays as it was set. */
function PageButton({ href, hint, label, className }: { href: string; hint: string; label: string; className?: string }) {
  return (
    <Tooltip>
      <TooltipTrigger
        delay={200}
        render={
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            aria-label={label}
            className={cn("focus-inset z-10 grid size-6 place-items-center justify-self-end rounded-control text-muted-foreground transition-[opacity,color,background-color] hover:bg-foreground/5 hover:text-foreground pointer-coarse:size-9", className)}
          />
        }
      >
        <PageNewTabIcon className="size-3.5" />
      </TooltipTrigger>
      <TooltipContent side="right">{hint}</TooltipContent>
    </Tooltip>
  );
}
