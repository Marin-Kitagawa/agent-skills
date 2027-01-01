"use client";
// The site's interface icons, all from our own line set. Icons on controls that do something
// (copy, download, save, switch theme …) move when the control around them is hovered; the rest
// (chevrons, checks, close buttons, status marks) are still, and carry no motion runtime. Size them
// with a size-* class like any other svg; they draw in the surrounding text colour.
import { forwardRef, useId, useMemo, type SVGProps } from "react";
import type { KubaiIconData } from "kubai-icons";
import { lineIconMarkup } from "kubai-icons/runtime";
import type { KubaiIconComponent, KubaiIconProps } from "kubai-icons-react";
// Still icons: the data alone.
import arrowDown from "kubai-icons/line/icons/arrow-down";
import arrowLeft from "kubai-icons/line/icons/arrow-left";
import arrowUp from "kubai-icons/line/icons/arrow-up";
import badgeVerified from "kubai-icons/line/icons/badge-verified";
import brush from "kubai-icons/line/icons/brush";
import check from "kubai-icons/line/icons/check";
import chevronDown from "kubai-icons/line/icons/chevron-down";
import chevronLeft from "kubai-icons/line/icons/chevron-left";
import chevronRight from "kubai-icons/line/icons/chevron-right";
import chevronUp from "kubai-icons/line/icons/chevron-up";
import circle from "kubai-icons/line/icons/circle";
import circleAlert from "kubai-icons/line/icons/circle-alert";
import circleCheck from "kubai-icons/line/icons/circle-check";
import circleX from "kubai-icons/line/icons/circle-x";
import command from "kubai-icons/line/icons/command";
import cornerDownLeft from "kubai-icons/line/icons/corner-down-left";
import eraser from "kubai-icons/line/icons/eraser";
import fileCode from "kubai-icons/line/icons/file-code";
import info from "kubai-icons/line/icons/info";
import loaderCircle from "kubai-icons/line/icons/loader-circle";
import maximize from "kubai-icons/line/icons/maximize";
import minimize from "kubai-icons/line/icons/minimize";
import pencil from "kubai-icons/line/icons/pencil";
import play from "kubai-icons/line/icons/play";
import redo from "kubai-icons/line/icons/redo";
import ruler from "kubai-icons/line/icons/ruler";
import search from "kubai-icons/line/icons/search";
import strokeWidth from "kubai-icons/line/icons/stroke-width";
import trash from "kubai-icons/line/icons/trash";
import triangleAlert from "kubai-icons/line/icons/triangle-alert";
import undo from "kubai-icons/line/icons/undo";
import x from "kubai-icons/line/icons/x";
// Moving icons: the React components, with their hover motion.
import Bookmark from "kubai-icons-react/line/icons/bookmark";
import Copy from "kubai-icons-react/line/icons/copy";
import CreditCard from "kubai-icons-react/line/icons/credit-card";
import Download from "kubai-icons-react/line/icons/download";
import ExternalLink from "kubai-icons-react/line/icons/external-link";
import FileText from "kubai-icons-react/line/icons/file-text";
import Languages from "kubai-icons-react/line/icons/languages";
import LayoutGrid from "kubai-icons-react/line/icons/layout-grid";
import Link from "kubai-icons-react/line/icons/link";
import Link2 from "kubai-icons-react/line/icons/link-2";
import MessageSquareText from "kubai-icons-react/line/icons/message-square-text";
import MoonLine from "kubai-icons-react/line/icons/moon";
import Settings from "kubai-icons-react/line/icons/settings";
import Pause from "kubai-icons-react/line/icons/pause";
import Play from "kubai-icons-react/line/icons/play";
import Plus from "kubai-icons-react/line/icons/plus";
import Rocket from "kubai-icons-react/line/icons/rocket";
import Sliders from "kubai-icons-react/line/icons/sliders";
import PaletteAi from "kubai-icons-react/line/icons/palette-ai";
import SunLine from "kubai-icons-react/line/icons/sun";
import Upload from "kubai-icons-react/line/icons/upload";
import Volume from "kubai-icons-react/line/icons/volume";
import VolumeX from "kubai-icons-react/line/icons/volume-x";

type Variant = "outline" | "fill";
export type UiIconProps = Omit<SVGProps<SVGSVGElement>, "ref" | "color"> & { size?: number | string; strokeWidth?: number; title?: string };

/** A still line icon: its markup and nothing else. */
function still(icon: KubaiIconData, name: string, variant?: Variant, stroke?: number) {
  const C = forwardRef<SVGSVGElement, UiIconProps>(({ size = 24, strokeWidth = stroke, title, className, ...rest }, ref) => {
    // Masks in the markup need an id of their own on the page.
    const id = "k" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const inner = useMemo(() => ({ __html: (title ? `<title>${title.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</title>` : "") + lineIconMarkup(icon, { strokeWidth, variant }).replace(/__K__/g, id) }), [strokeWidth, title, id]);
    return (
      <svg
        ref={ref}
        xmlns="http://www.w3.org/2000/svg"
        viewBox={icon.viewBox}
        width={size}
        height={size}
        fill="none"
        overflow="visible"
        role={title ? "img" : undefined}
        aria-hidden={title ? undefined : true}
        className={["kubai-icon kubai-line", `kubai-icon-${icon.name}`, className].filter(Boolean).join(" ")}
        dangerouslySetInnerHTML={inner}
        {...rest}
      />
    );
  });
  C.displayName = name;
  return C;
}

/**
 * A chevron, drawn to sit beside text. The icon fills two thirds of its own grid, which is taller
 * than the letters next to it, so here it gets a wider margin: at size-4 it is 8px tall, with a
 * stroke about as thick as the text's. The box keeps its size, so spacing and rotation still work.
 */
const chevron = (icon: KubaiIconData, name: string) => still({ ...icon, viewBox: "-4 -4 32 32" }, name, undefined, 2.25);

/** A line icon that plays its motion when the control around it is hovered. */
function moving(Icon: KubaiIconComponent, name: string, variant?: Variant) {
  const C = forwardRef<SVGSVGElement, UiIconProps & Pick<KubaiIconProps, "hover">>((props, ref) => <Icon ref={ref} trigger="parent" variant={variant} {...props} />);
  C.displayName = name;
  return C;
}

export const ArrowDownIcon = still(arrowDown, "ArrowDownIcon");
export const ArrowLeftIcon = still(arrowLeft, "ArrowLeftIcon");
export const ArrowUpIcon = still(arrowUp, "ArrowUpIcon");
export const BadgeVerifiedFillIcon = still(badgeVerified, "BadgeVerifiedFillIcon", "fill");
export const CheckIcon = still(check, "CheckIcon");
export const ChevronDownIcon = chevron(chevronDown, "ChevronDownIcon");
export const ChevronLeftIcon = chevron(chevronLeft, "ChevronLeftIcon");
export const ChevronRightIcon = chevron(chevronRight, "ChevronRightIcon");
export const ChevronUpIcon = chevron(chevronUp, "ChevronUpIcon");
export const CircleIcon = still(circle, "CircleIcon");
export const CircleAlertIcon = still(circleAlert, "CircleAlertIcon");
export const CircleCheckIcon = still(circleCheck, "CircleCheckIcon");
export const CircleCheckFillIcon = still(circleCheck, "CircleCheckFillIcon", "fill");
export const CircleXIcon = still(circleX, "CircleXIcon");
export const CircleXFillIcon = still(circleX, "CircleXFillIcon", "fill");
export const CommandIcon = still(command, "CommandIcon");
export const EnterKeyIcon = still(cornerDownLeft, "EnterKeyIcon");
export const EraserIcon = still(eraser, "EraserIcon");
export const FileCodeIcon = still(fileCode, "FileCodeIcon");
export const InfoIcon = still(info, "InfoIcon");
export const LoaderIcon = still(loaderCircle, "LoaderIcon");
export const ClearIcon = still(brush, "ClearIcon");
export const MaximizeIcon = still(maximize, "MaximizeIcon");
export const MinimizeIcon = still(minimize, "MinimizeIcon");
export const PencilIcon = still(pencil, "PencilIcon");
export const PlayFillIcon = still(play, "PlayFillIcon", "fill");
export const RedoIcon = still(redo, "RedoIcon");
export const RulerIcon = still(ruler, "RulerIcon");
export const SearchIcon = still(search, "SearchIcon");
export const StrokeWidthIcon = still(strokeWidth, "StrokeWidthIcon");
export const TrashIcon = still(trash, "TrashIcon");
export const TriangleAlertIcon = still(triangleAlert, "TriangleAlertIcon");
export const UndoIcon = still(undo, "UndoIcon");
export const XIcon = still(x, "XIcon");

export const BookmarkIcon = moving(Bookmark, "BookmarkIcon");
export const BookmarkFillIcon = moving(Bookmark, "BookmarkFillIcon", "fill");
export const CopyIcon = moving(Copy, "CopyIcon");
export const CreditCardIcon = moving(CreditCard, "CreditCardIcon");
export const DownloadIcon = moving(Download, "DownloadIcon");
export const FileTextIcon = moving(FileText, "FileTextIcon");
export const ExternalLinkIcon = moving(ExternalLink, "ExternalLinkIcon");
export const LanguagesIcon = moving(Languages, "LanguagesIcon");
export const LayoutGridIcon = moving(LayoutGrid, "LayoutGridIcon");
export const LinkIcon = moving(Link, "LinkIcon");
export const Link2Icon = moving(Link2, "Link2Icon");
export const MessageIcon = moving(MessageSquareText, "MessageIcon");
export const SettingsIcon = moving(Settings, "SettingsIcon");
export const PauseIcon = moving(Pause, "PauseIcon");
export const PlayIcon = moving(Play, "PlayIcon");
export const PlusIcon = moving(Plus, "PlusIcon");
export const MoonIcon = moving(MoonLine, "MoonIcon");
export const RocketIcon = moving(Rocket, "RocketIcon");
export const SlidersIcon = moving(Sliders, "SlidersIcon");
export const PaletteAiIcon = moving(PaletteAi, "PaletteAiIcon");
export const SunIcon = moving(SunLine, "SunIcon");
export const UploadIcon = moving(Upload, "UploadIcon");
export const VolumeIcon = moving(Volume, "VolumeIcon");
export const VolumeOffIcon = moving(VolumeX, "VolumeOffIcon");

/**
 * Search by drawing: the library's lens, open where the pencil of `square-pen` reaches in. It is
 * drawn here because the library has no such icon; the stroke is the line style's regular 2.
 */
export function SketchSearchIcon({ className, ...props }: Omit<SVGProps<SVGSVGElement>, "ref">) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={24} height={24} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className} {...props}>
      <path d="M12.2 2.6A8.5 8.5 0 1 0 19.45 12" />
      <path d="M17.01 17.01L21 21" />
      <path d="M11.713 14.169C10.346 14.677 9.699 14.917 9.291 14.509C8.883 14.101 9.123 13.454 9.631 12.087L10.238 10.45L17.522 3.167C17.732 2.957 18.332 2.357 19.077 2.357C19.823 2.357 20.423 2.957 20.633 3.167C20.843 3.377 21.443 3.977 21.443 4.723C21.443 5.468 20.843 6.068 20.633 6.278L13.35 13.562Z" />
    </svg>
  );
}

/** A page that opens in a new tab: `file-text` with its lower right corner open for a small arrow pointing out. */
export function PageNewTabIcon({ size = 24, className, ...props }: Omit<UiIconProps, "ref" | "title">) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" overflow="visible" aria-hidden className={className} {...props}>
      <path d="M20 10.5L20 7.85C20 5.435 20 3.904 19.048 2.952C18.096 2 16.565 2 14.15 2L9.85 2C7.435 2 5.904 2 4.952 2.952C4 3.904 4 5.435 4 7.85L4 16.15C4 18.565 4 20.096 4.952 21.048C5.904 22 7.435 22 9.85 22L10.5 22M8 8L16 8M8 12L11.5 12" />
      <path d="M14.5 22L22 14.5M16 14.5L22 14.5L22 20.5" />
    </svg>
  );
}

// Brand marks are drawn as their owners publish them, not redrawn in our line style.
type MarkProps = Omit<SVGProps<SVGSVGElement>, "ref">;

/** The GitHub mark. */
export function GithubIcon({ className, ...props }: MarkProps) {
  return (
    <svg viewBox="0 0 16 16" width={16} height={16} fill="currentColor" aria-hidden className={className} {...props}>
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  );
}

/** The npm logo. */
export function NpmIcon({ className, ...props }: MarkProps) {
  return (
    <svg viewBox="0 0 24 24" width={16} height={16} fill="currentColor" aria-hidden className={className} {...props}>
      <path d="M1.763 0C.786 0 0 .786 0 1.763v20.474C0 23.214.786 24 1.763 24h20.474c.977 0 1.763-.786 1.763-1.763V1.763C24 .786 23.214 0 22.237 0zM5.13 5.323l13.837.019-.009 13.836h-3.464l.01-10.382h-3.456L12.04 19.17H5.113z" />
    </svg>
  );
}

/** The X (formerly Twitter) logo. */
export function XBrandIcon({ className, ...props }: MarkProps) {
  return (
    <svg viewBox="0 0 24 24" width={16} height={16} fill="currentColor" aria-hidden className={className} {...props}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644Z" />
    </svg>
  );
}
