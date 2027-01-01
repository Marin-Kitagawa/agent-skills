import { pick, type Locale } from "./i18n";

export const REPO = "https://github.com/kubai087/kubai-icons";
/** The repository the Swift package is published to, which Xcode and SwiftPM install from. */
export const SWIFT_REPO = "https://github.com/kubai087/kubai-icons-swift";
/** The Flutter package on pub.dev. */
export const FLUTTER_PACKAGE = "kubai_icons";
/** The Rust package on crates.io. */
export const RUST_PACKAGE = "kubai-icons";
/** The package for Native Shell (NSH) apps on crates.io. */
export const NSH_PACKAGE = "kubai-icons-nsh";
/** The icons the home page's Modules demo can import. */
export const MODULE_DEMO = ["folder", "bell", "lock", "mail"];
export const AUTHOR = { name: "Kubai087", x: "https://x.com/kubai087" } as const;
/** Opens a direct message to the author on X, which takes the account's numeric id. X asks visitors to log in first. */
export const AUTHOR_MESSAGE = "https://x.com/messages/compose?recipient_id=703796597335822336";
/** The author's name as shown to people: Chinese pages use the Chinese one. */
export const authorName = (locale: string) => (locale === "zh" ? "枯白 Kubai" : AUTHOR.name);
/**
 * A partner's or sponsor's address with utm_source=kubaiicons, so their analytics can tell
 * visits from this site apart. An address that already names a source keeps its own.
 */
export function withSource(url: string): string {
  const u = new URL(url);
  if (!u.searchParams.has("utm_source")) u.searchParams.set("utm_source", "kubaiicons");
  return u.toString();
}
/** The post on X that describes the paid places, where the open first-screen place links. */
export const SPONSOR_POST = "https://x.com/Kubai087/status/2120923602031919194";
/**
 * A paid sponsor. The icon is a path under public/. A card shows the tagline after the name and the
 * line below them. The English texts are also keys in the src/i18n catalogs. A no-break space keeps
 * a term such as "coding agent" on one line.
 */
export type Sponsor = { name: string; site: string; icon: string; tagline?: { en: string; zh: string }; line: { en: string; zh: string } };
/** The one paid sponsor slot on the home page's first screen, billed monthly. null while it is open. */
export const SPONSOR: Sponsor | null = {
  name: "Airfoil",
  site: "https://www.airfoil.studio/careers?utm_source=kubai-icons",
  icon: "/sponsors/airfoil.webp",
  line: {
    en: "The design studio behind Exa and Vapi is hiring designers and illustrators in Asia",
    zh: "Exa 和 Vapi 幕后的设计工作室，正在亚洲招募设计师与插画师",
  },
};
/** How many sponsor cards the home page shows below the first screen. */
export const SPONSOR_PLACES = 3;
/** What a sponsor card costs a month, in US dollars. */
export const SPONSOR_CARD_PRICE = 59;
/** Where a sponsor card is paid for. */
export const SPONSOR_CHECKOUT = "https://buy.stripe.com/eVqaEY6pf8nBgzR27vcV207";
/** What a card on the partners page costs, once, in US dollars. */
export const PARTNER_PRICE = 60;
/** Where a card on the partners page is paid for. */
export const PARTNER_CHECKOUT = "https://buy.stripe.com/dRm7sMdRH47l6Zh6nLcV204";
/**
 * The whole site's page views and visitors in the past 7 days, from its analytics, and a round
 * estimate of its page views a month.
 */
export const TRAFFIC = { views: 65656, visitors: 4220, monthViews: 200000 };
/** The sponsors in those cards, billed monthly, in the order they joined. The remaining places show as open. */
export const SPONSORS: Sponsor[] = [
  {
    name: "Lody",
    site: "https://lody.ai/",
    icon: "/sponsors/lody.webp",
    tagline: { en: "run your coding\u00a0agent anywhere", zh: "随时随地使用你的 coding\u00a0agent" },
    line: {
      en: "Keep your existing AI subscription, work across your devices and share sessions with team",
      zh: "继续使用你已有的 AI 订阅在不同设备间无缝切换，随时与队友共享会话、接力开发",
    },
  },
];
/** Shown rounded down where a star count is needed and GitHub could not be reached at build time. */
export const STARS_FALLBACK = 2300;
/** The repository's star count from GitHub's public API, or null when it cannot be read. */
export async function fetchStars(init?: RequestInit): Promise<number | null> {
  try {
    const res = await fetch(REPO.replace("github.com/", "api.github.com/repos/"), init);
    if (!res.ok) return null;
    const { stargazers_count: stars } = await res.json();
    return typeof stars === "number" ? stars : null;
  } catch {
    return null;
  }
}
export type Downloads = { total: number; week: number };
/** The day the packages were first published; the total counts from here. */
const FIRST_PUBLISHED = "2026-11-08";
/** Used when npm cannot be reached at build time: the counts of the packages in PACKAGES through 2026-12-27. */
export const DOWNLOADS_FALLBACK: Downloads = { total: 254220, week: 79154 };

/**
 * The npm packages' combined downloads, all time and in the last 7 days, or null when npm cannot
 * be read. npm's counts trail by a day or two. A range may span at most 18 months, so the total
 * is asked for a year at a time.
 */
export async function fetchDownloads(init?: RequestInit): Promise<Downloads | null> {
  const names = Object.values(PACKAGES).join(",");
  const sum = async (period: string) => {
    const res = await fetch(`https://api.npmjs.org/downloads/point/${period}/${names}`, init);
    if (!res.ok) throw new Error(`npm ${res.status}`);
    const counts: Record<string, { downloads: number } | null> = await res.json();
    return Object.values(PACKAGES).reduce((n, name) => {
      if (counts[name] === null && NEW_PACKAGES.includes(name)) return n;
      const d = counts[name]?.downloads;
      if (typeof d !== "number") throw new Error(`npm: no count for ${name}`);
      return n + d;
    }, 0);
  };
  const day = (d: Date) => d.toISOString().slice(0, 10);
  try {
    const periods: string[] = [];
    const today = new Date();
    for (let from = new Date(FIRST_PUBLISHED); from <= today; from = new Date(Date.UTC(from.getUTCFullYear() + 1, from.getUTCMonth(), from.getUTCDate()))) {
      const to = new Date(Date.UTC(from.getUTCFullYear() + 1, from.getUTCMonth(), from.getUTCDate() - 1));
      periods.push(`${day(from)}:${day(to < today ? to : today)}`);
    }
    const [week, ...years] = await Promise.all(["last-week", ...periods].map(sum));
    return { total: years.reduce((a, b) => a + b, 0), week };
  } catch {
    return null;
  }
}
/** The public address of the site, without a trailing slash. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://icons.kubai.design").replace(/\/$/, "");
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
/** A path under the site's base path, for files in public/. */
export const asset = (p: string) => `${BASE}${p.startsWith("/") ? p : `/${p}`}`;
/**
 * The npm packages whose downloads the site adds up. One that npm has no counts for makes the site
 * show the saved counts instead, unless it is in NEW_PACKAGES.
 */
export const PACKAGES = {
  react: "kubai-icons-react",
  vue: "kubai-icons-vue",
  svelte: "kubai-icons-svelte",
  solid: "kubai-icons-solid",
  reactNative: "kubai-icons-react-native",
  core: "kubai-icons",
  static: "kubai-icons-static",
} as const;
/** Packages just published, which count as 0 until npm has counts for them. Take one out once it does. */
const NEW_PACKAGES: string[] = [PACKAGES.reactNative];
/** The general feedback form, with the page it was opened from filled in. */
export const feedbackUrl = (page: string) => `${REPO}/issues/new?template=feedback.yml&page=${encodeURIComponent(page)}`;
/** The bug form for one icon, with its name filled in. */
export const reportIconUrl = (name: string) => `${REPO}/issues/new?template=icon-bug.yml&icons=${encodeURIComponent(name)}`;
/** The issue form for submitting an icon, with its name and motion filled in. */
export const submitUrl = (name: string, motion: string) =>
  `${REPO}/issues/new?template=icon-submission.yml&title=${encodeURIComponent(`[Icon submission] ${name}`)}&name=${encodeURIComponent(name)}&motion=${encodeURIComponent(motion)}`;
/** A prompt that has a coding agent put the icons into the project it is working on. */
export const productPrompt = (locale: Locale = "en") =>
  pick(
    locale,
    `Add Kubai Icons to this project:
1. Install the package for its framework: kubai-icons-react for React or Next.js, kubai-icons-vue for Vue or Nuxt, kubai-icons-svelte for Svelte or SvelteKit, kubai-icons-solid for Solid 1.9+ or SolidStart, kubai-icons-react-native and react-native-svg for React Native or Expo, the Swift package at {swift} for SwiftUI, {flutter} from pub.dev for Flutter, the crate {rust} for Rust or {nsh} for Native Shell (NSH), the Go module {repoPath}/packages/mygo or {repoPath}/packages/nsgo for MyGo or NSGo, kubai-icons for anything else.
2. Choose one style and use it throughout: layered for marketing pages and large icons, two-tone for navigation, buttons and lists, line for interface icons next to text. Find icons by name and tags in {site}/data/index.json (icons = layered, duotone = two-tone, line = line). Usage is at {site}/docs/.
3. Replace the icons in the navigation and main actions with Kubai Icons of the same meaning. Keep their sizes and colors, and change no other code.
4. Run the project's build, then tell me which icons changed. List any with no good match instead of forcing one.`,
    `把 Kubai Icons 接入这个项目：
1. 根据项目的框架安装对应的包：React 或 Next.js 用 kubai-icons-react，Vue 或 Nuxt 用 kubai-icons-vue，Svelte 或 SvelteKit 用 kubai-icons-svelte，Solid 1.9+ 或 SolidStart 用 kubai-icons-solid，React Native 或 Expo 用 kubai-icons-react-native 和 react-native-svg，SwiftUI 用 Swift 软件包 {swift}，Flutter 用 pub.dev 上的 {flutter}，Rust 用 crates.io 上的 {rust}，Native Shell（NSH）用 {nsh}，MyGo 或 NSGo 用 Go 模块 {repoPath}/packages/mygo 或 {repoPath}/packages/nsgo，其他情况用 kubai-icons。
2. 选定一种风格并全程统一：分层适合营销页和大尺寸图标，双色适合导航、按钮和列表，线性适合和文字并排的界面图标。在 {site}/data/index.json 中按名称和标签查找图标（icons 是分层，duotone 是双色，line 是线性），用法参考 {site}/docs/。
3. 把导航和主要按钮上的图标换成含义相同的 Kubai Icons，保持原有的尺寸和颜色，不改动其他代码。
4. 运行项目的构建，然后告诉我换了哪些图标。没有合适的就列出来，不要勉强替换。`,
    { site: SITE_URL, repo: REPO, swift: SWIFT_REPO, flutter: FLUTTER_PACKAGE, rust: RUST_PACKAGE, nsh: NSH_PACKAGE, repoPath: REPO.replace(/^https:\/\//, "") },
  );
/** A prompt that has an agent choose icon files for a slide deck or a document. */
export const slidesPrompt = (locale: Locale = "en") =>
  pick(
    locale,
    `Add Kubai Icons to my slides or document. It may be something new or an existing file that needs polish. Use your judgment on where icons help; not every page needs one. Keep one style and size throughout.

Icon list: {site}/data/index.json (icons = layered, duotone = two-tone, line = line)
Download an SVG:
- Layered: {site}/api/icon/<name>.svg?color=<six-digit hex without #>, adding &variant=soft for a softer look
- Two-tone: https://api.iconify.design/kubai-duotone/<name>.svg?height=96&color=%23<six-digit hex without #>
- Line: https://api.iconify.design/kubai-line/<name>.svg?height=96&color=%23<six-digit hex without #>
Match the file's main color where you can. If the tool can't use SVG, convert to a PNG with a transparent background.`,
    `用 Kubai Icons 给我的 PPT 或文档配图标。可以是正在做的新内容，也可以是美化现有文件。哪里加图标合适由你判断，不必每页都有，整份文件的风格和大小保持统一。

图标清单：{site}/data/index.json（icons 是分层，duotone 是双色，line 是线性），中文含义见 {site}/data/keywords.json
下载 SVG：
- 分层：{site}/api/icon/<图标名>.svg?color=<不带 # 的六位色值>，想要柔和一些就加 &variant=soft
- 双色：https://api.iconify.design/kubai-duotone/<图标名>.svg?height=96&color=%23<不带 # 的六位色值>
- 线性：https://api.iconify.design/kubai-line/<图标名>.svg?height=96&color=%23<不带 # 的六位色值>
颜色尽量取文件的主色。工具不支持 SVG 时，转成透明背景的 PNG。`,
    { site: SITE_URL, repo: REPO },
  );
export const agentPrompt  = (query = "", locale: Locale = "en") => {
  const subject = query.trim();
  const task = subject ? pick(locale, 'a "{subject}" icon', "一个“{subject}”图标", { subject }) : pick(locale, "a new icon", "一个新图标");
  return pick(locale, `Draw {task} with the Kubai Icons skill. If the skill is not installed, clone {repo} into your skills folder as kubai-icons first, then follow its SKILL.md.`, `使用 Kubai Icons Skill 绘制{task}。如尚未安装此 Skill，请先将 {repo} 克隆到你的 skills 目录，命名为 kubai-icons，然后按其中的 SKILL.md 操作。`, { task, repo: REPO });
};
/** A prompt that has a coding agent post an icon as a submission, after the author agrees to the terms. */
export const submitPrompt = (locale: Locale = "en") =>
  pick(
    locale,
    `Submit my icon to the Kubai Icons library:
1. Export it as an SVG by running node scripts/export.mjs --only <name> in the skill folder.
2. Ask me to confirm that I made it, that it contains no logos or copied artwork, and that I agree to publish it under the MIT License. Stop if I do not confirm.
3. Run gh issue create --repo kubai087/kubai-icons --title "[Icon submission] <name>" with a body using these headings: "### Name" (kebab-case), "### What it does on hover" and "### Files" (the SVG in a code block, plus the icon's .js source if there is one).
4. Tell me the issue link.`,
    `把我绘制的图标提交到 Kubai Icons 图标库：
1. 在 Skill 目录中运行 node scripts/export.mjs --only <图标名>，导出 SVG。
2. 请我确认：图标由我绘制，不含徽标或抄袭的内容，并同意以 MIT 许可证发布。未确认则停止。
3. 运行 gh issue create --repo kubai087/kubai-icons --title "[Icon submission] <图标名>"，正文使用这些标题："### Name"（短横线连接的小写英文）、"### What it does on hover"、"### Files"（用代码块放入 SVG，如有 .js 源文件也一并放入）。
4. 告诉我 Issue 链接。`,
    { site: SITE_URL, repo: REPO },
  );
/** A prompt that has a coding agent clone or update the skill in its skills folder. */
export const installSkillPrompt = (locale: Locale = "en") =>
  pick(
    locale,
    `Install the Kubai Icons skill for me:
clone {repo} into your skills folder as kubai-icons
(~/.claude/skills in Claude Code, ~/.agents/skills in Codex;
if it's already there, pull the latest version instead),
make sure SKILL.md exists in that folder, and tell me when it's ready.`,
    `请帮我安装 Kubai Icons Skill：
将 {repo} 克隆到你的 skills 文件夹中，目录名为 kubai-icons
（Claude Code 使用 ~/.claude/skills，Codex 使用 ~/.agents/skills；
如果已经存在，则改为拉取最新版本），
确认该文件夹中有 SKILL.md，准备好后告诉我。`,
    { repo: REPO },
  );
/** A prefilled GitHub issue for an icon request. */
export const requestUrl = (query = "") =>
  `${REPO}/issues/new?template=icon-request.yml${query ? `&title=${encodeURIComponent(`[Icon request] ${query}`)}` : ""}`;
