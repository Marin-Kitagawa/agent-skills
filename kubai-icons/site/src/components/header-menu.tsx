"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Collapsible } from "@base-ui/react/collapsible";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { ChevronDownIcon, ExternalLinkIcon, GithubIcon, LanguagesIcon, LayoutGridIcon, MessageIcon, PaletteAiIcon, SettingsIcon, UploadIcon, Link2Icon, XBrandIcon, XIcon } from "@/components/kit/ui-icons";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { track } from "@/lib/analytics";
import { absolute } from "@/lib/seo";
import { LONG_NAV } from "@/lib/i18n";
import { AUTHOR, authorName, feedbackUrl, REPO } from "@/lib/site";
import { LanguageItems, useLanguages } from "./language-switch";
import { ThemeMenuItem } from "./theme-toggle";
import { SoundMenuItem } from "./sound-toggle";
import { useResetAcrossLg } from "@/lib/use-reset-across-lg";
import { useLocale, useLocalize, useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";

/** Each row is a full-size touch target, and lower where a mouse is used. */
const ITEM = "min-h-11 gap-2.5 rounded-lg px-3 lg:pointer-fine:min-h-9";
/** Marks a link that leaves the site. */
const Away = () => <ExternalLinkIcon className="ms-auto size-3.5 text-muted-foreground" />;

const wide = () => matchMedia("(min-width: 64rem)").matches;
/** Room beside the menu, and a pointer that can rest on a row: the languages open in a menu of their own. */
const cascades = () => matchMedia("(min-width: 40rem) and (hover: hover)").matches;

/**
 * The menu at the end of the bar: the feedback link, the author's profile, and the theme, sound and
 * language, with one row per item. Where the bar is too narrow for its secondary links, they are here
 * too, and the panel hangs from the header; in a wide window it hangs from the button.
 */
export function HeaderMenu() {
  return <HeaderMenuPanel key={useResetAcrossLg()} />;
}

function HeaderMenuPanel() {
  const trigger = useRef<HTMLButtonElement>(null);
  const tr = useTr();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger ref={trigger} render={<Button variant="outline" size="icon" aria-label={tr("Menu", "菜单")} className="group" />}>
        {/* Both lie in one place, and turn into each other as the menu opens and closes. */}
        <span className="grid text-muted-foreground *:col-start-1 *:row-start-1 *:size-[18px] *:transition-[opacity,scale,rotate] *:duration-200 *:ease-out motion-reduce:*:transition-none">
          <SettingsIcon className="group-data-popup-open:scale-50 group-data-popup-open:rotate-90 group-data-popup-open:opacity-0" />
          <XIcon className="scale-50 -rotate-90 opacity-0 group-data-popup-open:scale-100 group-data-popup-open:rotate-0 group-data-popup-open:opacity-100" />
        </span>
      </DropdownMenuTrigger>
      <MenuPrimitive.Portal>
        <MenuPrimitive.Positioner anchor={() => (wide() ? trigger.current : document.querySelector("[data-site-header]"))} side="bottom" align="end" sideOffset={6} collisionPadding={0} className="isolate z-50 outline-none">
          <MenuPrimitive.Popup
            data-slot="dropdown-menu-content"
            className={cn(
              "mx-2 flex max-h-[calc(var(--available-height)-0.5rem)] w-[calc(var(--anchor-width)-1rem)] origin-top flex-col overflow-hidden rounded-card bg-popover text-popover-foreground [--menu-pad:8px] shadow-float ring-1 ring-float-edge outline-none sm:w-80 lg:mx-0 lg:w-64",
              // Drops in from just under the header and leaves the same way.
              "transition-[opacity,translate,scale] duration-200 ease-out data-ending-style:-translate-y-2 data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:-translate-y-2 data-starting-style:scale-[0.98] data-starting-style:opacity-0",
            )}
          >
            <Rows />
          </MenuPrimitive.Popup>
        </MenuPrimitive.Positioner>
      </MenuPrimitive.Portal>
    </DropdownMenu>
  );
}

/** The rows. They render only while the menu is open, so they can ask what the window and the pointer allow. */
function Rows() {
  const path = usePathname() ?? "/";
  const tr = useTr();
  const loc = useLocalize();
  const locale = useLocale();
  const cascade = cascades();
  return (
    <ScrollArea variant={cascade ? "menu" : "menu stable"} viewClassName="overscroll-contain p-(--menu-pad) [--scrollbar-ends:14px]">
      {/* In the bar from md, as SiteHeader has it. */}
      {LONG_NAV.has(locale) && (
        <DropdownMenuItem className={cn(ITEM, "md:hidden")} render={<Link href={loc("/skill/")} />}>
          <PaletteAiIcon />{tr("Skill", "Skill")}
        </DropdownMenuItem>
      )}
      <DropdownMenuItem className={cn(ITEM, "lg:hidden")} render={<Link href={loc("/icons/submit/")} />}>
        <UploadIcon />{tr("Submit an icon", "提交图标")}
      </DropdownMenuItem>
      <DropdownMenuItem className={ITEM} render={<a href={feedbackUrl(absolute(path))} target="_blank" rel="noreferrer" />} onClick={() => track("feedback_open")}>
        <MessageIcon />{tr("Feedback", "反馈")}<Away />
      </DropdownMenuItem>
      <DropdownMenuItem className={cn(ITEM, "lg:hidden")} render={<a href={REPO} target="_blank" rel="noreferrer" />}>
        <GithubIcon />GitHub<Away />
      </DropdownMenuItem>
      <DropdownMenuItem className={ITEM} render={<a href={AUTHOR.x} target="_blank" rel="noreferrer" />} onClick={() => track("author_x_open", { place: "header_menu" })}>
        <XBrandIcon />{tr("{name} on X", "{name} 的 X 主页", { name: authorName(locale) })}<Away />
      </DropdownMenuItem>
      <DropdownMenuSeparator className="mx-1 my-1.5" />
      <ThemeMenuItem className={ITEM} />
      <SoundMenuItem className={ITEM} />
      <Languages cascade={cascade} />
      <DropdownMenuSeparator className="mx-1 my-1.5 lg:hidden" />
      <DropdownMenuItem className={cn(ITEM, "lg:hidden")} render={<Link href={loc("/showcase/")} />}>
        <LayoutGridIcon />{tr("Showcase", "项目墙")}
      </DropdownMenuItem>
      <DropdownMenuItem className={cn(ITEM, "lg:hidden")} render={<Link href={loc("/links/")} />}>
        <Link2Icon />{tr("Partners", "合作伙伴")}
      </DropdownMenuItem>
    </ScrollArea>
  );
}

/**
 * The languages behind one row, which shows the current one. With a mouse they open in a menu beside it:
 * after a short rest on the row, and staying open while the pointer crosses other rows on its way there.
 * On touch screens and phones they open in place, below the row.
 */
function Languages({ cascade }: { cascade: boolean }) {
  const tr = useTr();
  const { current, links } = useLanguages();
  const [open, setOpen] = useState(false);
  const row = (
    <>
      <LanguagesIcon />{tr("Language", "语言")}
      <span className="ms-auto text-muted-foreground">{current}</span>
    </>
  );
  if (cascade) return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger delay={150} closeDelay={150} className={cn(ITEM, "[&>svg:last-child]:ms-0 [&>svg:last-child]:text-muted-foreground")}>{row}</DropdownMenuSubTrigger>
      {/* Its first row lies level with the row that opens it, and its edge just clear of the menu's. */}
      <DropdownMenuSubContent side="inline-end" sideOffset={12} alignOffset={-6} className="w-48 rounded-card [--menu-pad:8px]">
        <LanguageItems links={links} className="min-h-8 rounded-lg px-3" />
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
  return (
    <Collapsible.Root open={open} onOpenChange={setOpen}>
      {/* The list opens downward and the rows above stay where they are; the panel scrolls once it is full. */}
      <DropdownMenuItem className={ITEM} closeOnClick={false} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {row}
        <ChevronDownIcon className={cn("text-muted-foreground transition-transform duration-200", open && "rotate-180")} />
      </DropdownMenuItem>
      <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0">
        <LanguageItems links={links} className="min-h-10 rounded-lg ps-9.5 pe-3" />
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}
