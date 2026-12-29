// The entries of the updates page, newest first. Neighbours may trade places where that closes a gap
// in the wall, which is four cells wide, or two on small screens.
import type { IconStyle } from "./icons";
import { msg } from "./i18n";

type Text = { en: string; zh: string };
/**
 * A film, /media/updates/<file>.mp4, which functions/media reads from the R2 bucket kubai-icons-media:
 *   wrangler r2 object put kubai-icons-media/updates/<file>.mp4 --remote --content-type video/mp4 --file <film>
 * Its cover is a short silent loop in public/updates/, <file>-loop.mp4, with the loop's first frame as
 * <file>.webp. `tint` colours the dark around the film while it plays.
 */
export type UpdateFilm = { file: string; width: number; height: number; seconds: number; tint: string };
/** The icons of a release, one group per style. */
export type UpdateIcons = { style: IconStyle; names: string[] }[];
export type Update = {
  id: string;
  /** The day it was announced, as YYYY-MM-DD. */
  date: string;
  /** Its place on the wall: "big" is two cells wide and high, "tall" two high. One cell otherwise. */
  size?: "big" | "tall";
  title: Text;
  /** The page on this site that shows more, as an English path. */
  href?: string;
  /** The id of its post on X. */
  post: string;
} & ({ film: UpdateFilm; icons?: never } | { icons: UpdateIcons; film?: never });

export const UPDATES_DESCRIPTION = msg("Films and new icons from every Kubai Icons release.");
export const UPDATES_DESCRIPTION_ZH = "Kubai Icons 历次发布的视频与新图标。";

export const UPDATES: Update[] = [
  {
    id: "lody-sponsor", date: "2026-12-27", size: "big", post: "2137072517693227241",
    title: { en: "Lody becomes a sponsor", zh: "Lody 成为赞助方" },
    film: { file: "lody-sponsor", width: 1920, height: 1080, seconds: 9, tint: "#1d3a7a" },
  },
  {
    id: "ai-icons", date: "2026-12-26", size: "big", post: "2136821478805151959",
    title: { en: "166 AI icons", zh: "166 个 AI 功能图标" },
    href: "/icons/sets/line/ai-features/",
    film: { file: "ai-icons", width: 1920, height: 1080, seconds: 36, tint: "#233142" },
  },
  {
    id: "sketch-search", date: "2026-12-25", post: "2136366309348974622",
    title: { en: "Search by sketch", zh: "手绘草图查找" },
    href: "/icons/",
    film: { file: "sketch-search", width: 1440, height: 1080, seconds: 35, tint: "#5f9eba" },
  },
  {
    id: "style-engine", date: "2026-12-23", size: "big", post: "2135672914049687639",
    title: { en: "Style engine", zh: "风格引擎" },
    href: "/docs/guides/style-engine/",
    film: { file: "style-engine", width: 1920, height: 1080, seconds: 21, tint: "#2747f2" },
  },
  {
    id: "line-balance", date: "2026-12-21", post: "2134878241328652353",
    title: { en: "Line icons, rebalanced", zh: "线性图标优化" },
    href: "/docs/guides/line/",
    film: { file: "line-balance", width: 1920, height: 1080, seconds: 13, tint: "#808899" },
  },
  {
    id: "showcase", date: "2026-12-19", post: "2134158017566503390",
    title: { en: "Showcase wall", zh: "项目墙" },
    href: "/showcase/",
    film: { file: "showcase", width: 1488, height: 1080, seconds: 16, tint: "#5285c7" },
  },
  {
    id: "go", date: "2026-12-17", size: "tall", post: "2133484557198643678",
    title: { en: "MyGo and NSGo", zh: "支持 MyGo 和 NSGo" },
    href: "/docs/mygo/",
    film: { file: "go", width: 1080, height: 1080, seconds: 6, tint: "#5b759e" },
  },
  {
    id: "typora", date: "2026-12-16", post: "2133067206376513865",
    title: { en: "In Typora", zh: "用于 Typora" },
    href: "/showcase/",
    film: { file: "typora", width: 1344, height: 1080, seconds: 13, tint: "#858495" },
  },
  {
    id: "trigger-auto", date: "2026-12-09", post: "2130586595229417939",
    title: { en: "Icons that follow their control", zh: "图标跟随所在控件播放" },
    href: "/docs/guides/button-hover/",
    film: { file: "trigger-auto", width: 1920, height: 1080, seconds: 12, tint: "#517dc8" },
  },
  {
    id: "beauty-icons", date: "2026-12-08", size: "big", post: "2130195734901473347",
    title: { en: "Beauty and salon", zh: "美容美发" },
    icons: [
      { style: "layered", names: ["makeup-brush", "cream-jar", "pump-bottle", "barber-pole", "hair-clipper", "stone-stack"] },
      { style: "duotone", names: ["lipstick", "nail-polish", "perfume", "mirror", "ring-light", "cream-jar"] },
      { style: "line", names: ["hair-dryer", "comb", "lipstick", "nail-polish", "perfume", "ring-light"] },
    ],
  },
  {
    id: "home-icons", date: "2026-12-01", post: "2127586291902754941",
    title: { en: "Around the house", zh: "家居" },
    icons: [{ style: "layered", names: ["air-conditioner", "bed-double", "door-open", "garage", "heater", "lamp-ceiling"] }],
  },
  {
    id: "line-batch", date: "2026-11-29", size: "tall", post: "2126986207951471043",
    title: { en: "453 icons, smoother motion", zh: "453 个新图标与更顺滑的动效" },
    href: "/icons/",
    film: { file: "line-batch", width: 1080, height: 1080, seconds: 73, tint: "#7c899d" },
  },
  {
    id: "line-style", date: "2026-11-26", size: "big", post: "2125808746047971329",
    title: { en: "The line style", zh: "线性风格" },
    href: "/docs/guides/line/",
    film: { file: "line-style", width: 1920, height: 1080, seconds: 37, tint: "#8f7e9b" },
  },
  {
    id: "origin", date: "2026-11-25", post: "2125258824445743576",
    title: { en: "It began with a folder", zh: "从一个文件夹图标开始" },
    film: { file: "origin", width: 1488, height: 1080, seconds: 64, tint: "#888792" },
  },
  {
    id: "weather-devices", date: "2026-11-23", post: "2124824110031319389",
    title: { en: "Weather and devices", zh: "天气与数码" },
    icons: [{ style: "layered", names: ["action-camera", "graphics-card", "fitness-band", "ring-light", "foldable-phone", "handheld-console", "brick-phone", "vhs-tape", "cd-player", "pda", "zap", "clouds", "cloud-sun-rain", "cloud-moon-rain", "windsock", "snowman"] }],
  },
  {
    id: "two-tone", date: "2026-11-21", size: "big", post: "2124033523195806015",
    title: { en: "The two-tone style", zh: "双色风格" },
    href: "/docs/guides/duotone/",
    film: { file: "two-tone", width: 1920, height: 1080, seconds: 26, tint: "#858198" },
  },
  {
    id: "dessert-icons", date: "2026-11-19", post: "2123116365888487514",
    title: { en: "Desserts", zh: "甜品" },
    icons: [{ style: "layered", names: ["candy-cane", "chocolate-bar", "gumball-machine", "candy-jar", "pudding", "cotton-candy"] }],
  },
  {
    id: "y2k-icons", date: "2026-11-17", post: "2122673122566644158",
    title: { en: "Y2K", zh: "千禧年" },
    icons: [{ style: "layered", names: ["flip-phone", "digital-pet", "cassette-player", "jukebox", "toy-robot", "monorail", "claw-machine", "jetpack", "plasma-ball"] }],
  },
  {
    id: "pet-icons", date: "2026-11-16", post: "2122357349151383553",
    title: { en: "Pets", zh: "宠物" },
    icons: [{ style: "layered", names: ["pet-bowl", "yarn-ball", "bird-cage", "litter-box", "pet-food-bag", "cat-tree"] }],
  },
  {
    id: "motion-curves", date: "2026-11-15", post: "2121845833121579166",
    title: { en: "Motion that settles", zh: "动效曲线更新" },
    film: { file: "motion-curves", width: 1920, height: 1080, seconds: 30, tint: "#37435b" },
  },
  {
    id: "office-icons", date: "2026-11-15", post: "2121638625582653570",
    title: { en: "Office", zh: "办公" },
    icons: [{ style: "layered", names: ["filing-cabinet", "paper-shredder", "coffee-machine", "water-cooler", "office-chair", "standing-desk"] }],
  },
  {
    id: "garden-icons", date: "2026-11-13", post: "2121123775051891148",
    title: { en: "Yard and garden", zh: "院子和园艺" },
    icons: [{ style: "layered", names: ["fence", "birdhouse", "greenhouse", "beehive", "seed-packet", "rain-barrel", "rake", "grill", "wind-chime"] }],
  },
  {
    id: "camping-icons", date: "2026-11-12", post: "2120830679089090681",
    title: { en: "Camping", zh: "露营" },
    icons: [{ style: "layered", names: ["lantern", "thermos", "cooler", "matchbox", "camp-stove", "sleeping-bag", "picnic-basket", "hammock", "carabiner"] }],
  },
  {
    id: "gadgets-school-road", date: "2026-11-12", size: "tall", post: "2120551252253974750",
    title: { en: "Gadgets, school and the road", zh: "数码、校园和出行" },
    film: { file: "gadgets-school-road", width: 1080, height: 1920, seconds: 34, tint: "#383de0" },
  },
  {
    id: "school-icons", date: "2026-11-11", post: "2120484329830916286",
    title: { en: "Back to school", zh: "校园" },
    icons: [{ style: "layered", names: ["alphabet-blocks", "pencil-case", "locker", "book-stack", "pencil-cup", "school-bus", "seesaw", "stacking-rings"] }],
  },
  {
    id: "library", date: "2026-11-09", size: "big", post: "2119603850210635910",
    title: { en: "The icon library", zh: "图标库发布" },
    href: "/icons/",
    film: { file: "library", width: 1920, height: 1080, seconds: 60, tint: "#546c96" },
  },
  {
    id: "gadget-icons", date: "2026-11-10", post: "2120110508909133962",
    title: { en: "Gadgets", zh: "数码小物" },
    icons: [{ style: "layered", names: ["retro-computer", "item-tracker", "dock", "wireless-charger", "bomb", "option", "usb-c-port", "wristwatch", "eject"] }],
  },
  {
    id: "skill", date: "2026-11-03", post: "2117605750474428446",
    title: { en: "The first skill", zh: "Skill 首次发布" },
    href: "/skill/",
    film: { file: "skill", width: 1760, height: 1080, seconds: 26, tint: "#91878e" },
  },
];
