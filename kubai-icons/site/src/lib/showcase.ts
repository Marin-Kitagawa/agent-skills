import list from "./showcase.json";
import { msg } from "./i18n";
import { asset, REPO } from "./site";

export type ShowcaseCategory = "commercial" | "opensource" | "design" | "ecosystem";

export type ShowcaseProject = {
  slug: string;
  name: string;
  /** The project's own colour logo or app icon, a file in public/showcase/. */
  logo?: string;
  /** A one-colour mark the home page shows in place of the logo, a file in public/showcase/mono/. */
  mark?: string;
  site: string;
  category: ShowcaseCategory;
  featured: boolean;
  badge: string;
  via: string;
  /** Primary Kubai icon style used by this project (defaults to layered). */
  style?: "layered" | "duotone" | "line";
  /** How many Kubai icons the project uses. */
  iconCount?: number;
  /** The most visible of them (layered names, at most 12); lit on the showcase mosaic. */
  icons?: string[];
  summary: { en: string; zh: string };
};

export const SHOWCASE_PROJECTS = list as ShowcaseProject[];
/** Apps, tools and design systems that use the icons; ports and registries are not shown. */
export const SHOWCASE_USERS = SHOWCASE_PROJECTS.filter((p) => p.category !== "ecosystem");
export const showcaseLogo = (p: ShowcaseProject, monochrome = false) =>
  p.logo ? asset(`/showcase/${monochrome && p.featured ? "mono/" : ""}${p.logo}`) : null;

export const SHOWCASE_DESCRIPTION = msg("Production apps, open-source tools, and design systems shipping with Kubai Icons.");
export const SHOWCASE_DESCRIPTION_ZH = "使用 Kubai Icons 的商业应用、开源项目与设计系统。";


/** Pre-filled GitHub issue link so projects can submit their logo and link. */
export const showcaseSubmitUrl = () =>
  `${REPO}/issues/new?title=${encodeURIComponent("[Project showcase] ")}&body=${encodeURIComponent(
    "Project name:\nURL:\nCategory (commercial / open source / design system):\nKubai package or style used:\nLogo or app icon in its own colours (SVG, or PNG at least 96px):\nOne-line description:",
  )}`;
