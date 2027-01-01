"use client";
import { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ElementType, type ReactNode } from "react";
import { BookmarkFillIcon, BookmarkIcon, ChevronDownIcon, CopyIcon, GithubIcon, PlayFillIcon } from "@/components/kit/ui-icons";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { CodeBlock } from "@/components/code-block";
import { CopyButton, copyText } from "@/components/copy-button";
import { ColorPopover } from "@/components/kit/color-picker";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { HoverIcon, IconImage, prefetchIcon } from "@/components/kit/icon-image";
import { LineIcon } from "@/components/kit/line-icon";
import { lineStill } from "kubai-icons";
import { useLineSettings } from "@/lib/line-settings";
import { isRound } from "@/lib/line";
import { useShaped } from "@/lib/line-shape";
import { ShapeCommand } from "./line-shape-controls";
import { IconWait, NameWait } from "@/components/kit/skeleton";
import { IconLink } from "@/components/kit/icon-link";
import { Segmented } from "@/components/kit/segmented";
import { Glide } from "@/components/kit/glide";
import { scrollRow, useScrollRow } from "@/components/kit/scroll-row";
import { useSmoothHeight } from "@/components/kit/use-smooth-height";
import { inset, quietLink, tagLink, tile } from "@/components/kit/styles";
import { toggleSaved, useSaved } from "@/lib/collection";
import { FACETS, loadKeywords, peekKeywords, dartCase, goName, pascal, rustCase, swiftCase, type IconMeta, type Category, type Keywords } from "@/lib/icons";
import { download, resolvedSvg, svgToPng } from "@/lib/export";
import { highlightSnippet } from "@/lib/highlight-snippet";
import { track } from "@/lib/analytics";
import { toast } from "sonner";
import { burst } from "@/lib/ceremony";
import { sound } from "@/lib/sound";
import { PACKAGES, REPO, asset } from "@/lib/site";
import { iconLabel } from "@/lib/seo";
import { languageOf } from "@/lib/i18n";
import { useLocale, useLocalize, useTr } from "@/lib/use-locale";
import { NewMark } from "@/components/kit/new-mark";
import { cn } from "@/lib/utils";
import { PREVIEW_SIZE, swatchesFor, type Badge as BadgeMode } from "./prefs";
import { useDark } from "@/lib/use-dark";
import { useIcon, useLocalName } from "./icon-tile";

type Props = {
  meta: IconMeta;
  related: IconMeta[];
  categories: Category[];
  color: string;
  variant: "color" | "soft";
  badge: BadgeMode;
  onBadge: (b: BadgeMode) => void;
  /** Sets the accent colour, which every icon in the browser shares. */
  onColor: (hex: string) => void;
  onOpen: (m: IconMeta) => void;
  /** Searches the browser for a keyword. Without it, keywords link to the browser. */
  onKeyword?: (word: string) => void;
  /** Filters the browser by category. When given, the category shows beside the name and links to it. */
  onCategory?: (id: string) => void;
  /** The element or component that renders the icon's name, and the line under it. */
  title: ElementType;
  description: ElementType;
  /** The heading in place of the icon's code name, on the icon's own page. */
  heading?: string;
  /** Shown in the preview until the live icon has loaded, in place of a bar. */
  placeholder?: ReactNode;
  /** The dialog's link to the icon's own page, shown beside the link to its source. */
  pageLink?: ReactNode;
  /** Controls above the preview, such as the style switch on the icon's own page. */
  controls?: ReactNode;
};

const LANG_KEY = "kubai-icons:code";
/** The package each code tab installs, for the update command shown on new icons. */
const UPDATE_PACKAGE = { react: "kubai-icons-react", vue: "kubai-icons-vue", svelte: "kubai-icons-svelte", solid: "kubai-icons-solid", html: "kubai-icons", js: "kubai-icons", "react-native": PACKAGES.reactNative };

/** The Swift package's color argument for a hex color, left out when it is the style's default. */
/**
 * An icon's code in a Go package, MyGo or NSGo, from the package of its style. MyGo's view
 * takes the window's context, NSGo's returns a node.
 */
function goSnippet(pkg: "mygo" | "nsgo", style: "kubai" | "duotone" | "line", name: string, fields: string[]) {
  return `import "github.com/kubai087/kubai-icons/packages/${pkg}/${style}"\n\n${style}.${goName(name)}().View(${pkg === "mygo" ? "c, " : ""}${style}.Options{${["Size: 32", ...fields].join(", ")}})`;
}

/** A Go package's color field for a hex color, left out when it is the style's default. */
function goColor(pkg: "mygo" | "nsgo", color: string, defaultHex: string) {
  const hex = color.replace("#", "").toUpperCase();
  if (!/^[0-9A-F]{6}$/.test(hex) || hex === defaultHex) return [];
  return [`Color: ${pkg === "mygo" ? `ui.Hex("#${hex}")` : `core.RGB(0x${hex})`}`];
}

/** Both Go packages' code for one icon. */
const goSnippets = (code: (pkg: "mygo" | "nsgo") => string) => ({ mygo: code("mygo"), nsgo: code("nsgo") });

function swiftColor(color: string, defaultHex?: string) {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(color);
  if (!m || (defaultHex && color.replace("#", "").toUpperCase() === defaultHex)) return "";
  const [r, g, b] = m.slice(1).map((h) => Number((parseInt(h, 16) / 255).toFixed(3)));
  return `, color: Color(red: ${r}, green: ${g}, blue: ${b})`;
}

/**
 * An icon's code in the Flutter package. The color is left out when it is the default hex color:
 * a line icon's follows the text there too.
 */
function flutterSnippet(style: "" | "Duotone" | "Line", name: string, color: string, defaultHex: string | undefined, args: string[]) {
  const hex = color.replace("#", "").toUpperCase();
  const all = ["size: 32", ...(/^[0-9A-F]{6}$/.test(hex) && hex !== defaultHex ? [`color: Color(0xFF${hex})`] : []), ...args];
  return `import 'package:kubai_icons/kubai_icons.dart';\n\nKubai${style}Icon(Kubai${style}Icons.${dartCase(name)}, ${all.join(", ")})`;
}

/** An icon's code in the Rust package, with its colour as red, green and blue. */
function rustSnippet(style: "layered" | "duotone" | "line", name: string, color: string, defaultHex: string, { look = "", soft, badge }: { look?: string; soft?: boolean; badge?: boolean }) {
  const hex = color.replace("#", "").toUpperCase(), rgb = (/^[0-9A-F]{6}$/.test(hex) ? hex : defaultHex).match(/../g)!.map((c) => `0x${c}`).join(", ");
  const paint = `${style}::paint([${rgb}])`, icon = `${style}::${rustCase(name)}()`;
  const fields = [...(soft ? ["variant: Variant::Soft"] : []), ...(badge ? [`badge: icon.tone()${style === "line" ? ".unwrap_or_default().into()" : ""}`] : [])];
  if (!fields.length) return `use kubai_icons::${style};\n\nlet svg = ${icon}${look}.svg(&${paint});`;
  const names = style === "line" ? "{line, Paint}" : `${style}::{self, Paint${soft ? ", Variant" : ""}}`;
  return `use kubai_icons::${names};\n\nlet icon = ${icon};\nlet paint = Paint { ${fields.join(", ")}, ..${paint} };\nlet svg = icon${look}.svg(&paint);`;
}

/** An icon's TSX in the package for Native Shell apps, without the props that are the defaults. */
function nshSnippet(style: "layered" | "duotone" | "line", name: string, color: string, props: string[]) {
  const component = `${pascal(style)}Icon`, icon = `${pascal(name)}Icon`;
  return `import { ${component}, ${icon} } from "kubai-icons-nsh/${style}";\n\n<${[component, `icon={${icon}}`, "size={32}", `color="${color}"`, ...props].join(" ")} />`;
}

/**
 * An icon's Rust in the package for Native Shell apps, without the props that are the defaults.
 * packages/nsh/tests/app.rs compiles code written like this.
 */
function nshRustSnippet(style: "layered" | "duotone" | "line", name: string, color: string, defaultHex: string, { stroke = 2, variant, badge }: { stroke?: number; variant?: string; badge?: boolean } = {}) {
  const hex = color.replace("#", "").toUpperCase(), colored = /^[0-9A-F]{6}$/.test(hex) && hex !== defaultHex;
  const kind = `${pascal(style)}Variant`;
  const calls = [
    `icon(${style}::${rustCase(name)}())`,
    "size(32.0)",
    ...(stroke !== 2 ? [`stroke_width(${Number.isInteger(stroke) ? stroke.toFixed(1) : stroke})`] : []),
    ...(variant ? [`variant(${kind}::${pascal(variant)})`] : []),
    ...(colored ? [`color(Some(Hsla::from(rgb(0x${hex}))))`] : []),
    ...(badge ? ["semantic_badge(true)"] : []),
  ];
  const names = [...(variant ? [kind] : []), style, `${style}_icon`].join(", ");
  return `use kubai_icons_nsh::{${names}};\nuse nsh_core::prelude::*;\n\n${[`${style}_icon()`, ...calls].join("\n    .")}`;
}

/** An icon's TSX in the React Native package, from the icon's own file: an import by name can bundle the whole style. */
function reactNativeSnippet(style: "layered" | "duotone" | "line", name: string, color: string, props: string) {
  const P = pascal(name);
  return `import ${P} from "${PACKAGES.reactNative}/${style}/icons/${name}";\n\n<${P} size={32} color="${color}"${props} />`;
}

/** How long a touch preview holds the hover pose, including the move there. */
const PLAY_MS = 1100;
/** Lets the panel finish appearing before a touch preview starts. */
const AUTOPLAY_DELAY = 320;

/** The side of a downloaded PNG, in pixels. */
const PNG_SIZE = 512;

/** A small label above a group of controls. */

/** One icon's preview, code and downloads, in the dialog or on the icon's own page. */
export function IconDetail({ meta, related, categories, color, variant, badge, onBadge, onColor, onOpen, onCategory, onKeyword, title: Title, description: Description, heading, placeholder, pageLink, controls }: Props) {
  const bc = badge === "semantic" ? "semantic" : undefined;
  const mainBc = meta.badge ? bc : undefined;
  const icon = useIcon(meta);
  const saved = useSaved(meta.name);
  const tr = useTr();
  const locale = useLocale();
  const loc = useLocalize();
  const [keywords, setKeywords] = useState<Keywords | null>(null);
  const [noKeywords, setNoKeywords] = useState(false);
  const [showKeywords, setShowKeywords] = useState(false);
  const owner = meta.base ?? meta.name;
  useEffect(() => {
    let live = true;
    setNoKeywords(false);
    // The panel works without them.
    loadKeywords(locale).then((all) => { if (live) setKeywords(all[owner] ?? null); }).catch(() => { if (live) setNoKeywords(true); });
    return () => { live = false; };
  }, [owner, locale]);
  const [pinned, setPinned] = useState(false);
  const playing = useRef(0);
  const play = useCallback(() => {
    window.clearTimeout(playing.current);
    setPinned(true);
    playing.current = window.setTimeout(() => setPinned(false), PLAY_MS);
  }, []);
  // Touch screens have no hover, so each icon plays once when it is shown.
  const loaded = Boolean(icon);
  useEffect(() => {
    if (!loaded || !matchMedia("(hover: none)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = window.setTimeout(play, AUTOPLAY_DELAY);
    return () => {
      window.clearTimeout(start);
      window.clearTimeout(playing.current);
      setPinned(false);
    };
  }, [meta.name, loaded, play]);
  const [lang, setLang] = useState("react");
  // The last framework is restored before the panel paints.
  useLayoutEffect(() => {
    try { setLang(localStorage.getItem(LANG_KEY) || "react"); } catch { /* storage may be blocked */ }
  }, []);
  const pickLang = (next: string) => {
    setLang(next);
    try { localStorage.setItem(LANG_KEY, next); } catch { /* storage may be blocked */ }
  };
  const hex = color.toUpperCase(), dark = useDark();
  const P = pascal(meta.name);
  const cat = categories.find((c) => c.id === meta.category);
  const catName = cat ? tr(cat.en, cat.zh ?? cat.en) : undefined;
  const facets = locale === "en" ? FACETS : [{ key: "local" as const, label: languageOf(locale).name, zh: languageOf(locale).name }, ...FACETS];
  const duo = meta.style === "duotone", line = meta.style === "line";
  const { variant: lineVariant, s: stroke, shape } = useLineSettings();
  // In a shape the packages don't ship, the code stays the same and a command brings the shape to the
  // project (ShapeCommand); the SVG and PNG files are drawn ahead, ready before a click asks for them.
  const shaped = line && !isRound(shape);
  const badgeInk = mainBc ? icon?.tone : undefined;
  const still = useShaped(shaped && icon ? { name: meta.name, variant: lineVariant, s: stroke, shape, still: { color: hex, size: 32, ...(badgeInk ? { badge: badgeInk } : {}) } } : null);
  const snippets = useMemo((): Record<string, string> => {
    // A line icon also takes the stroke width and variant chosen in the browser.
    if (line) {
      const v = lineVariant === "outline" ? "" : lineVariant;
      return {
        react: `import { ${P} } from "kubai-icons-react/line";\n\n<${P} size={32} color="${color}" strokeWidth={${stroke}}${v ? ` variant="${v}"` : ""}${mainBc ? ' badgeColor="semantic"' : ""} />`,
        svelte: `<script>\nimport { ${P} } from "kubai-icons-svelte/line";\n</script>\n\n<${P} size={32} color="${color}" strokeWidth={${stroke}}${v ? ` variant="${v}"` : ""}${mainBc ? ' badgeColor="semantic"' : ""} />`,
        vue: `<script setup>\nimport { ${P} } from "kubai-icons-vue/line";\n</script>\n\n<template>\n  <${P} :size="32" color="${color}" :stroke-width="${stroke}"${v ? ` variant="${v}"` : ""}${mainBc ? ' badge-color="semantic"' : ""} />\n</template>`,
        solid: `import { ${P} } from "kubai-icons-solid/line";\n\n<${P} size={32} color="${color}" strokeWidth={${stroke}}${v ? ` variant="${v}"` : ""}${mainBc ? ' badgeColor="semantic"' : ""} />`,
        // The web component draws the default shape only: another is the drawing itself.
        html: shaped && still ? still : `<script type="module" src="https://cdn.jsdelivr.net/npm/kubai-icons@0/dist/cdn/element.js"></script>\n\n<kubai-icon name="${meta.name}" icon-style="line" size="32" color="${color}" stroke-width="${stroke}"${v ? ` variant="${v}"` : ""}${mainBc ? ' badge-color="semantic"' : ""}></kubai-icon>`,
        js: `import { createIcon, ${P} } from "kubai-icons/line";\n\ndocument.body.append(createIcon(${P}, { size: 32, color: "${color}", strokeWidth: ${stroke}${v ? `, variant: "${v}"` : ""}${mainBc ? ', badgeColor: "semantic"' : ""} }));`,
        // The React Native, Swift, Flutter, Rust, NSH and Go packages have the default shape only.
        ...(shaped ? {} : {
          "react-native": reactNativeSnippet("line", meta.name, color, ` strokeWidth={${stroke}}${v ? ` variant="${v}"` : ""}${mainBc ? ' badgeColor="semantic"' : ""}`),
          // Swift leaves out its defaults: a stroke of 2 and the outline variant.
          swift: `import SwiftUI\nimport KubaiIcons\n\nKubaiLineIcon(.${swiftCase(meta.name)}, size: 32${stroke !== 2 ? `, strokeWidth: ${stroke}` : ""}${v ? `, variant: .${swiftCase(v)}` : ""}${swiftColor(color)}${mainBc ? ", badge: .semantic" : ""})`,
          flutter: flutterSnippet("Line", meta.name, color, "000000", [...(stroke !== 2 ? [`strokeWidth: ${stroke}`] : []), ...(v ? [`variant: KubaiLineVariant.${dartCase(v)}`] : []), ...(mainBc ? ["semanticBadge: true"] : [])]),
          rust: rustSnippet("line", meta.name, color, "000000", { look: `.look(line::Variant::${pascal(v || "outline")}, ${Number.isInteger(stroke) ? stroke.toFixed(1) : stroke})`, badge: Boolean(mainBc) }),
          nsh: nshSnippet("line", meta.name, color, [`strokeWidth={${stroke}}`, ...(v ? [`variant="${v}"`] : []), ...(mainBc ? ["semanticBadge"] : [])]),
          "nsh-rust": nshRustSnippet("line", meta.name, color, "000000", { stroke, variant: v, badge: Boolean(mainBc) }),
          // Go leaves out its defaults too.
          ...goSnippets((pkg) => goSnippet(pkg, "line", meta.name, [...goColor(pkg, color, "000000"), ...(v ? [`Variant: line.${goName(v)}`] : []), ...(stroke !== 2 ? [`StrokeWidth: ${stroke}`] : []), ...(mainBc ? ["SemanticBadge: true"] : [])])),
        }),
      };
    }
    // A two-tone icon has the same name and props, from the duotone path of each package.
    if (duo) return {
      react: `import { ${P} } from "kubai-icons-react/duotone";\n\n<${P} size={32} color="${color}"${mainBc ? ' badgeColor="semantic"' : ""} />`,
      svelte: `<script>\nimport { ${P} } from "kubai-icons-svelte/duotone";\n</script>\n\n<${P} size={32} color="${color}"${mainBc ? ' badgeColor="semantic"' : ""} />`,
      vue: `<script setup>\nimport { ${P} } from "kubai-icons-vue/duotone";\n</script>\n\n<template>\n  <${P} :size="32" color="${color}"${mainBc ? ' badge-color="semantic"' : ""} />\n</template>`,
      solid: `import { ${P} } from "kubai-icons-solid/duotone";\n\n<${P} size={32} color="${color}"${mainBc ? ' badgeColor="semantic"' : ""} />`,
      html: `<script type="module" src="https://cdn.jsdelivr.net/npm/kubai-icons@0/dist/cdn/element.js"></script>\n\n<kubai-icon name="${meta.name}" icon-style="duotone" size="32" color="${color}"${mainBc ? ' badge-color="semantic"' : ""}></kubai-icon>`,
      js: `import { createIcon, ${P} } from "kubai-icons/duotone";\n\ndocument.body.append(createIcon(${P}, { size: 32, color: "${color}"${mainBc ? ', badgeColor: "semantic"' : ""} }));`,
      "react-native": reactNativeSnippet("duotone", meta.name, color, mainBc ? ' badgeColor="semantic"' : ""),
      swift: `import SwiftUI\nimport KubaiIcons\n\nKubaiDuotoneIcon(.${swiftCase(meta.name)}, size: 32${swiftColor(color, "5A76F2")}${mainBc ? ", badge: .semantic" : ""})`,
      flutter: flutterSnippet("Duotone", meta.name, color, undefined, mainBc ? ["semanticBadge: true"] : []),
      rust: rustSnippet("duotone", meta.name, color, "5A76F2", {}),
      nsh: nshSnippet("duotone", meta.name, color, []),
      "nsh-rust": nshRustSnippet("duotone", meta.name, color, "5A76F2"),
      ...goSnippets((pkg) => goSnippet(pkg, "duotone", meta.name, goColor(pkg, color, "5A76F2"))),
    };
    const soft = (variant === "soft" ? ' variant="soft"' : "") + (mainBc ? ' badgeColor="semantic"' : "");
    return {
      react: `import { ${P} } from "kubai-icons-react";\n\n<${P} size={32} color="${color}"${soft} />`,
      svelte: `<script>\nimport { ${P} } from "kubai-icons-svelte";\n</script>\n\n<${P} size={32} color="${color}"${soft} />`,
      vue: `<script setup>\nimport { ${P} } from "kubai-icons-vue";\n</script>\n\n<template>\n  <${P} :size="32" color="${color}"${soft} />\n</template>`,
      solid: `import { ${P} } from "kubai-icons-solid";\n\n<${P} size={32} color="${color}"${soft} />`,
      html: `<script type="module" src="https://cdn.jsdelivr.net/npm/kubai-icons@0/dist/cdn/element.js"></script>\n\n<kubai-icon name="${meta.name}" size="32" color="${color}"${variant === "soft" ? ' variant="soft"' : ""}${mainBc ? ' badge-color="semantic"' : ""}></kubai-icon>`,
      js: `import { createIcon, ${P} } from "kubai-icons";\n\ndocument.body.append(createIcon(${P}, { size: 32, color: "${color}"${variant === "soft" ? ', variant: "soft"' : ""}${mainBc ? ', badgeColor: "semantic"' : ""} }));`,
      "react-native": reactNativeSnippet("layered", meta.name, color, soft),
      swift: `import SwiftUI\nimport KubaiIcons\n\nKubaiIcon(.${swiftCase(meta.name)}, size: 32${swiftColor(color, "5393FF")}${variant === "soft" ? ", variant: .soft" : ""}${mainBc ? ", badge: .semantic" : ""})`,
      flutter: flutterSnippet("", meta.name, color, undefined, [...(variant === "soft" ? ["variant: KubaiIconVariant.soft"] : []), ...(mainBc ? ["semanticBadge: true"] : [])]),
      rust: rustSnippet("layered", meta.name, color, "5393FF", { soft: variant === "soft", badge: Boolean(mainBc) }),
      nsh: nshSnippet("layered", meta.name, color, [...(variant === "soft" ? ['variant="soft"'] : []), ...(mainBc ? ["semanticBadge"] : [])]),
      "nsh-rust": nshRustSnippet("layered", meta.name, color, "5393FF", { variant: variant === "soft" ? "soft" : "", badge: Boolean(mainBc) }),
      ...goSnippets((pkg) => goSnippet(pkg, "kubai", meta.name, [...goColor(pkg, color, "5393FF"), ...(variant === "soft" ? ["Variant: kubai.Soft"] : []), ...(mainBc ? ["SemanticBadge: true"] : [])])),
    };
  }, [meta, P, color, variant, mainBc, duo, line, lineVariant, stroke, shaped, still]);
  // A drawing is long: it scrolls in a block of a usual height.
  const tall = (k: string) => shaped && k === "html";
  // A saved tab with no snippet (an unknown or retired value) shows React instead.
  const shownLang = lang in snippets ? lang : "react";
  const samples = useSmoothHeight<HTMLDivElement>(snippets[shownLang]);
  const npm = shownLang !== "swift" && shownLang !== "flutter" && shownLang !== "rust" && !shownLang.startsWith("nsh") && !shownLang.endsWith("go");
  const source = duo ? `${REPO}/blob/master/icons-duotone/${meta.name}.json` : line ? `${REPO}/blob/master/icons-line/${meta.name}.json` : `${REPO}/blob/master/icons/${meta.base ?? meta.name}.js`;

  // A line file is drawn at 24 px, the grid its strokes sit on.
  const svgText = () => (!icon ? "" : shaped && still ? still : line && icon.line ? lineStill(icon.line, { s: stroke, variant: lineVariant, color: hex, size: 32, ...(mainBc && icon.tone ? { badge: icon.tone } : {}) }) : resolvedSvg(icon, { color, variant, badgeColor: mainBc, size: 96 }));
  const saveFile = (format: "svg" | "png", file: Blob) => {
    download(`${meta.name}.${format}`, file);
    sound("download");
    toast.success(tr("Downloaded", "已下载"));
    track("icon_download", { icon: meta.name, format });
  };
  const actions = {
    // A copy also plays the icon's motion and blooms sparks from the button.
    copySvg: async (e: React.MouseEvent<HTMLElement>) => {
      const button = e.currentTarget;
      if (!(await copyText(svgText()))) return;
      play();
      burst(button, color);
      track("icon_copy", { icon: meta.name, format: "svg" });
    },
    svg: () => saveFile("svg", new Blob([svgText()], { type: "image/svg+xml" })),
    png: async () => saveFile("png", await svgToPng(svgText(), PNG_SIZE)),
  };
  const variants = related.filter((r) => r.base);
  const root = related.find((r) => !r.base);
  const local = useLocalName(meta);
  // Local names come with the keywords. A bar holds their place until then, so the English name
  // never shows first; it stays only when the keywords can't be had.
  const naming = locale !== "en" && !noKeywords && !peekKeywords(locale);
  // The title is a readable name: the page's heading, the local name, or the code name written
  // as words ("arrow-up" as "Arrow up"). The code name has its own line below.
  const readable = heading ?? local ?? iconLabel(meta.name);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[19.5rem_minmax(0,1fr)]">
      {/* The preview and its size samples lie on the soft ground itself: beside the details, or above them in a narrower window,
          where the samples stand next to the preview. Phones show the preview alone. */}
      <div className="flex flex-col">
        {controls && <div className="flex justify-center px-3 pt-gutter">{controls}</div>}
        <div className="flex flex-1 flex-col sm:max-lg:flex-row sm:max-lg:items-center">
          <button
            type="button"
            data-kubai-trigger
            onClick={() => { if (matchMedia("(hover: none)").matches) play(); else setPinned((v) => !v); }}
            className="focus-area relative grid h-40 w-full min-w-0 place-items-center sm:h-52 sm:flex-1 lg:h-auto lg:min-h-64 max-sm:[&>:is(span,svg,img)]:scale-[0.6]"
            aria-label={tr("Play the hover motion", "播放悬停动效")}
          >
            {line ? <LineIcon name={meta.name} size={PREVIEW_SIZE} color={color} hover={pinned} badgeColor={mainBc} /> : icon ? <HoverIcon icon={icon} size={PREVIEW_SIZE} color={color} variant={variant} badgeColor={mainBc} hover={pinned} /> : placeholder ?? (icon === null ? null : <IconWait size={PREVIEW_SIZE} />)}
            <small aria-hidden className={cn("absolute inset-x-0 bottom-2 hidden items-center justify-center gap-0.5 text-caption text-muted-foreground transition-opacity sm:pointer-coarse:flex", pinned && "opacity-0")}>
              <PlayFillIcon className="size-3" />{tr("Tap to play", "点击播放")}
            </small>
          </button>
          {/* Equal columns, every sample centred on one line and every label on another, which ends level with the code. */}
          <div className="mx-4 mb-gutter grid grid-cols-4 gap-2 max-sm:hidden sm:max-lg:my-0 sm:max-lg:me-gutter sm:max-lg:w-72">
            {[16, 24, 32, 48].map((s) => (
              <div key={s} className="flex flex-col items-center gap-1 py-2">
                <div className="grid h-12 place-items-center">
                  {line ? <LineIcon name={meta.name} size={s} color={color} badgeColor={mainBc} /> : icon ? <IconImage icon={icon} size={s} color={color} variant={variant} badgeColor={mainBc} /> : icon === null ? <span style={{ width: s, height: s }} /> : <IconWait size={s} />}
                </div>
                <span className="text-caption text-muted-foreground tabular-nums">{s}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* The details are a panel set into the ground, its corners following the outer ones. One distance lies inside its
          edge and between its groups, and a third of it inside a group. Every row reaches both edges, and the code takes the height left over. */}
      <div className={cn(inset, "flex flex-col gap-gutter max-lg:mt-0 lg:ms-0")}>
        {/* Every line here keeps one line's height, so switching versions never moves
            the controls below. */}
        <header key={meta.name} className="flex flex-col">
          {/* On its own page the name is the page's title: larger, and on a second line rather than cut short. */}
          <Title data-tip={readable} className={cn("min-w-0 text-title font-semibold", heading ? "text-balance [overflow-wrap:anywhere]" : "truncate lg:pe-10")}>{naming && !heading ? <NameWait name={readable} className="h-5 w-20" /> : readable}</Title>
          <div className="mt-1 flex flex-wrap items-center gap-x-4">
            <Description className={cn("flex h-6 items-center gap-4 text-caption whitespace-nowrap text-muted-foreground pointer-coarse:h-8", !onCategory && !meta.by && "sr-only")}>
              {onCategory && <a href={asset(loc(`/icons/category/${meta.category}/`))} data-in-page onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); onCategory(meta.category); } }} className={cn("tap relative", quietLink)}>{catName}</a>}
              {meta.by && <a href={`https://github.com/${meta.by}`} target="_blank" rel="noreferrer" className={cn("tap relative inline-flex items-center gap-1", quietLink)}><GithubIcon className="size-3.5" />{meta.by}</a>}
            </Description>
            {/* Every layered icon has keywords, so their button keeps its place while they load. */}
            {!keywords && !meta.style && !noKeywords && <span aria-hidden className="skeleton-in flex h-6 items-center pointer-coarse:h-8"><span className="h-2.5 w-14 rounded-sm bg-skeleton" /></span>}
            {keywords && (
              <Popover open={showKeywords} onOpenChange={setShowKeywords}>
                <PopoverTrigger className={cn("tap relative flex h-6 items-center gap-0.5 text-caption aria-expanded:text-foreground pointer-coarse:h-8", quietLink)}>
                  {tr("Keywords", "关键词")}
                  <ChevronDownIcon aria-hidden className="size-3.5" />
                </PopoverTrigger>
                <PopoverContent align="start" className="w-80 max-w-[calc(100vw-2rem)] p-0">
                  <dl className="grid max-h-[min(20rem,var(--available-height))] grid-cols-[auto_minmax(0,1fr)] items-start gap-x-4 gap-y-2 overflow-y-auto p-4">
                    {facets.map(({ key, label, zh }) => (
                      <Fragment key={key}>
                        <dt className="flex h-6 items-center text-caption text-muted-foreground pointer-coarse:h-8">{tr(label, zh)}</dt>
                        <dd className="flex flex-wrap gap-1">
                          {keywords[key].map((word) => (
                            <Tooltip key={word}>
                              <TooltipTrigger
                                delay={200}
                                render={
                                  <a
                                    href={asset(loc(`/icons/?q=${encodeURIComponent(word)}`))}
                                    data-in-page
                                    onClick={(e) => { if (onKeyword && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); setShowKeywords(false); onKeyword(word); } }}
                                    className={tagLink}
                                  />
                                }
                              >
                                {word}
                              </TooltipTrigger>
                              <TooltipContent>{tr("Search for “{word}”", "搜索“{word}”", { word })}</TooltipContent>
                            </Tooltip>
                          ))}
                        </dd>
                      </Fragment>
                    ))}
                  </dl>
                </PopoverContent>
              </Popover>
            )}
          </div>
        </header>

        <div className="space-y-2">
          {/* The two values to copy: the name used in code, and the colour, which also opens its panel. The name takes the
              room left over; where it doesn't fit beside the rest, they go below it. */}
          <div className="flex flex-wrap gap-2">
            <CopyField className="max-w-full grow" text={meta.name} label={tr("Copy name", "复制英文名")} onCopy={() => track("icon_copy", { icon: meta.name, format: "name" })}>
              <span data-tip={meta.name} className="min-w-0 flex-1 truncate ps-2.5 pe-2">{meta.name}</span>
            </CopyField>
            <div className="flex gap-2 max-md:grow">
              <CopyField className="max-md:grow" text={hex} label={tr("Copy color {hex}", "复制色值 {hex}", { hex })} onCopy={() => track("icon_copy", { icon: meta.name, format: "color" })}>
                <ColorPopover value={hex} onChange={onColor} hexLabel={tr("Hex color", "十六进制颜色")} presets={{ options: swatchesFor(meta.style ?? "layered", dark), label: tr("Accent color", "主色") }}>
                  <PopoverTrigger aria-label={`${tr("Custom color", "自定义颜色")} ${hex}`} data-tip={tr("Custom color", "自定义颜色")} className="tap focus-inset relative flex h-full flex-1 items-center gap-1.5 rounded-s-(--radius-in-1) ps-2.5 pe-2 transition-colors hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground">
                    <span aria-hidden className="size-3.5 rounded-pill" style={{ background: color }} />
                    {hex}
                  </PopoverTrigger>
                </ColorPopover>
              </CopyField>
              {pageLink}
              <IconLink label={tr("View source on GitHub", "在 GitHub 上查看源码")} link={<a href={source} target="_blank" rel="noreferrer" />}>
                <GithubIcon className="size-4" />
              </IconLink>
            </div>
          </div>
          <div className="flex gap-2">
            {/* One button in two parts: the wide part copies, the end part opens the downloads. The
                frame draws the button, and each part only tints its own area. */}
            <div className="flex h-11 min-w-0 flex-1 rounded-lg border border-(--button-solid-border) bg-[image:var(--button-solid)] bg-clip-border [background-origin:border-box] text-primary-foreground shadow-(--button-solid-shadow)">
              <button type="button" onClick={actions.copySvg} data-kubai-trigger className={cn(splitPart, "min-w-0 flex-1 gap-2 rounded-s-(--radius-in-1) px-5 text-control font-semibold whitespace-nowrap")}>
                <CopyIcon className="size-[18px]" />
                {tr("Copy SVG", "复制 SVG")}
              </button>
              <span aria-hidden className="my-3 w-px shrink-0 bg-primary-foreground/20" />
              <DropdownMenu>
                <DropdownMenuTrigger aria-label={tr("Download", "下载")} data-tip={tr("Download", "下载")} className={cn(splitPart, "w-11 shrink-0 rounded-e-(--radius-in-1)")}>
                  <ChevronDownIcon className="size-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" sideOffset={6} className="w-auto min-w-36">
                  <DropdownMenuItem className="px-2.5 py-2" onClick={actions.svg}>{tr("Download {format}", "下载 {format}", { format: "SVG" })}</DropdownMenuItem>
                  <DropdownMenuItem className="px-2.5 py-2" onClick={actions.png}>{tr("Download {format}", "下载 {format}", { format: "PNG" })}</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            {/* Collections hold layered icons. */}
            {!duo && !line && (
              <Button size="icon-xl" variant="outline" onClick={() => toggleSaved({ name: meta.name, color, variant, badge: mainBc })} aria-pressed={saved} aria-label={tr("Save to collection", "加入收藏夹")} data-tip={saved ? tr("Remove from collection", "移出收藏夹") : tr("Save to collection", "加入收藏夹")}>
                {saved ? <BookmarkFillIcon /> : <BookmarkIcon />}
              </Button>
            )}
          </div>
        </div>

        {variants.length > 0 && (
          <section className="space-y-2">
            <Segmented
              value={badge}
              onChange={onBadge}
              label={tr("Badge color", "角标颜色")}
              options={[
                { value: "mono", label: tr("Mono badges", "单色角标") },
                { value: "semantic", label: tr("Color badges", "双色角标") },
              ]}
            />
            <BadgeRow>
              <Glide still selector="[aria-current=true]" className={cn("rounded-control", chosenChip)} />
              {root && <VariantChip meta={root} active={root.name === meta.name} color={color} variant={variant} onOpen={onOpen} />}
              {variants.map((r) => (
                <VariantChip key={r.name} meta={r} active={r.name === meta.name} color={color} variant={variant} badge={bc} onOpen={onOpen} />
              ))}
            </BadgeRow>
          </section>
        )}

        {snippets && (
          <Tabs value={shownLang} onValueChange={pickLang} className="min-w-0 grow gap-0">
            <TabsList>
              <TabsTrigger value="react">React</TabsTrigger>
              <TabsTrigger value="vue">Vue</TabsTrigger>
              <TabsTrigger value="svelte">Svelte</TabsTrigger>
              <TabsTrigger value="solid">Solid</TabsTrigger>
              <TabsTrigger value="html">HTML</TabsTrigger>
              <TabsTrigger value="js">JS</TabsTrigger>
              {"react-native" in snippets && <TabsTrigger value="react-native">React Native</TabsTrigger>}
              {"swift" in snippets && <TabsTrigger value="swift">Swift</TabsTrigger>}
              {"flutter" in snippets && <TabsTrigger value="flutter">Flutter</TabsTrigger>}
              {"rust" in snippets && <TabsTrigger value="rust">Rust</TabsTrigger>}
              {"nsh" in snippets && <><TabsTrigger value="nsh">NSH (TSX)</TabsTrigger><TabsTrigger value="nsh-rust">NSH (Rust)</TabsTrigger></>}
              {"mygo" in snippets && <><TabsTrigger value="mygo">MyGo</TabsTrigger><TabsTrigger value="nsgo">NSGo</TabsTrigger></>}
            </TabsList>
            {/* Every snippet reserves its space, so the panel keeps its height across tabs. On phones,
                where that would leave much of the screen empty, only the chosen one takes room, and the
                height eases from one to the next. */}
            <div ref={samples} className="grid grow grid-rows-[minmax(0,1fr)]">
              {Object.keys(snippets).map((k) => (
                <CodeBlock key={k} joined code={snippets[k]} short={tall(k)} className="invisible [grid-area:1/1] max-sm:hidden" />
              ))}
              {Object.keys(snippets).map((k) => (
                <TabsContent key={k} value={k} className={cn("[grid-area:1/1] inert:hidden", tall(k) && "relative sm:[grid-area:1/1/3/2]")}>
                  <CodeBlock joined code={snippets[k]} html={highlightSnippet(snippets[k])} short={tall(k)} className={cn("h-full overflow-hidden", tall(k) && "sm:absolute sm:inset-0 sm:[&_[data-slot=scroll-area]]:h-full")} onCopy={() => { track("icon_copy", { icon: meta.name, format: k }); }} />
                </TabsContent>
              ))}
              {/* The HTML code is drawn in the chosen style already, so it takes the command's place. */}
              {shaped && (
                <div inert={shownLang === "html"} className={cn("space-y-2 pt-2 [grid-area:2/1]", shownLang === "html" && "invisible max-sm:hidden")}>
                  <p className="text-caption text-muted-foreground">{tr("To apply this style in your project, run once:", "要在项目中应用当前风格，请在根目录运行一次：")}</p>
                  <ShapeCommand via="icon" />
                </div>
              )}
            </div>
          </Tabs>
        )}

        {meta.new && (
          <section>
            <p className="flex items-start gap-2 text-caption text-muted-foreground">
              <NewMark />
              {meta.since
                ? tr("Added in v{version}. Projects on an earlier version need to update first.", "v{version} 新增，已安装旧版本的项目需要先更新", { version: meta.since })
                : tr("Coming in the next release. It can’t be installed from npm yet.", "将在下个版本发布，暂时还不能从 npm 安装")}
            </p>
            {/* Swift, Flutter, Rust, NSH and Go have no npm package to update, so the command folds away for them. */}
            {meta.since && (
              <div className={cn("grid transition-[grid-template-rows] duration-[240ms] ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none", npm ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                <div className="min-h-0 overflow-hidden" inert={!npm}>
                  <CodeBlock code={`npm i ${UPDATE_PACKAGE[shownLang as keyof typeof UPDATE_PACKAGE] ?? "kubai-icons"}@latest`} className="mt-2 rounded-control [&>button]:end-1" onCopy={() => track("install_copy", { icon: meta.name, via: "update" })} />
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

/** One part of the copy button: transparent, tinted under the pointer, while pressed and while its menu is open. */
const splitPart = "tap focus-inset relative flex items-center justify-center transition-colors select-none hover:bg-primary-foreground/10 active:bg-primary-foreground/5 aria-expanded:bg-primary-foreground/10";

/** A value in a frame, with a button that copies it. */
function CopyField({ text, label, className, onCopy, children }: { text: string; label: string; className?: string; onCopy: () => void; children: ReactNode }) {
  return (
    <div className={cn("flex h-8 min-w-0 items-center rounded-control border border-input-edge bg-input-fill font-mono text-caption text-muted-foreground", className)}>
      {children}
      <span aria-hidden className="h-full border-s" />
      <CopyButton text={text} label={label} className="focus-inset h-full w-7.5 shrink-0 rounded-s-none rounded-e-(--radius-in-1) border-0" onCopy={onCopy} />
    </div>
  );
}

/** The version on show: a deeper fill than the others', without an outline. */
const chosenChip = "bg-foreground/10";

/** An icon's badged versions: one row that scrolls on phones, whole rows from edge to edge elsewhere. */
function BadgeRow({ children }: { children: ReactNode }) {
  const { ref, style, arrows } = useScrollRow<HTMLDivElement>();
  return (
    <div className="relative">
      {arrows}
      {/* Room around the tiles, so the row doesn't cut a focus outline. */}
      <div ref={ref} style={style} className={cn("relative isolate -m-1 grid gap-2 p-1 max-sm:auto-cols-[3rem] max-sm:grid-flow-col sm:grid-cols-[repeat(auto-fill,minmax(3rem,1fr))]", scrollRow)}>
        {children}
      </div>
    </div>
  );
}

function VariantChip({ meta, active, color, variant, badge, onOpen }: { meta: IconMeta; active: boolean; color: string; variant: "color" | "soft"; badge?: string; onOpen: (m: IconMeta) => void }) {
  const icon = useIcon(meta);
  const local = useLocalName(meta);
  return (
    <button
      type="button"
      data-tip={local ?? meta.name}
      aria-current={active}
      data-kubai-trigger
      onClick={() => onOpen(meta)}
      onPointerEnter={() => { if (icon) prefetchIcon(icon, { color, variant, badgeColor: badge }, PREVIEW_SIZE); }}
      className={cn(tile(), "aspect-square w-full rounded-control", active && [chosenChip, "hover:bg-foreground/10 in-[[data-glide]]:bg-transparent"])}
    >
      {meta.style === "line" ? <LineIcon name={meta.name} size={28} color={color} badgeColor={badge} /> : icon ? <HoverIcon icon={icon} size={28} color={color} variant={variant} badgeColor={badge} /> : icon === null ? null : <IconWait size={28} />}
    </button>
  );
}
