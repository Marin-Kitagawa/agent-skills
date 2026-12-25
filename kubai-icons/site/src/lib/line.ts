// The line style (线性): kubai-icons/line. Its icons load as one chunk, like the two-tone ones,
// and are drawn by the package runtime at the stroke width and variant chosen in the browser.
export type LineVariant = "outline" | "line-duo" | "fill" | "solid-tint";

export const LINE_VARIANTS: { value: LineVariant; en: string; zh: string }[] = [
  { value: "outline", en: "Line", zh: "线性" },
  { value: "line-duo", en: "Line two-tone", zh: "线性双色" },
  { value: "fill", en: "Solid", zh: "面性" },
  { value: "solid-tint", en: "Solid tint", zh: "面性填充" },
];
/** The stroke range the browser offers, and the common widths marked on it. */
export const LINE_STROKE = { min: 0.25, max: 3, step: 0.25, regular: 2 };
export const LINE_STROKES = [1.5, 1.75, 2, 2.5];
/** The stroke the site draws line icons at until a visitor picks one. */
export const LINE_SITE_STROKE = 1.75;

/**
 * A line icon's shape. corner: how round the corners are, 1 as drawn to 0 for points; smooth: how
 * softly a corner runs into its sides, 1 for a continuous curve to 0 for a plain arc; space: the
 * clear space between parts, 1 as drawn to 0 for the tightest; cap: round or flat line ends, whose
 * corners are drawn to match. These are the values of the engine's own axis (styles/line/styles.mjs).
 */
export type LineShape = { corner: number; smooth: number; space: number; cap: "round" | "flat" };
export const ROUND: LineShape = { corner: 1, smooth: 1, space: 1, cap: "round" };
/** The named shapes: the points of the engine's axis that were checked icon by icon (PRESETS there). */
export const LINE_SHAPES: { value: string; en: string; zh: string; shape: LineShape }[] = [
  { value: "round", en: "Round", zh: "圆润", shape: ROUND },
  { value: "neutral", en: "Neutral", zh: "中性", shape: { corner: 0.8, smooth: 0.5, space: 1, cap: "round" } },
  { value: "crisp", en: "Crisp", zh: "利落", shape: { corner: 0.6, smooth: 0, space: 0, cap: "round" } },
  { value: "sharp", en: "Sharp", zh: "锐利", shape: { corner: 0, smooth: 0, space: 0, cap: "flat" } },
];
export const sameShape = (a: LineShape, b: LineShape) => a.corner === b.corner && a.smooth === b.smooth && a.space === b.space && a.cap === b.cap;
// The named shapes on the one scale that sets everything together, and any point between them in
// proportion: the same as shapeAt in styles/line/styles.mjs, which `npx kubai-icons-style` uses.
const STOPS: [number, LineShape][] = LINE_SHAPES.map((x, i) => [[0, 33, 67, 100][i], x.shape]);
/** The shape at a point of the scale from round (0) to sharp (100). */
export function shapeAt(v: number): LineShape {
  const x = Math.max(0, Math.min(100, v)), i = Math.max(1, STOPS.findIndex(([at]) => x <= at)), [a, A] = STOPS[i - 1], [b, B] = STOPS[i], k = (x - a) / (b - a);
  const mix = (key: "corner" | "smooth" | "space") => +(A[key] + (B[key] - A[key]) * k).toFixed(3);
  return { corner: mix("corner"), smooth: mix("smooth"), space: mix("space"), cap: x >= 84 ? "flat" : "round" };
}
/** Where a shape is on the scale; null for one set value by value that is not on it. */
export function pointOf(shape: LineShape): number | null {
  for (let v = 0; v <= 100; v++) if (sameShape(shapeAt(v), shape)) return v;
  return null;
}
/** The command that gives the line icons of a project a shape. */
export function shapeCommand(shape: LineShape): string {
  const at = pointOf(shape), pc = (v: number) => +(v * 100).toFixed(1);
  const what = at === null ? `--corners ${pc(shape.corner)} --curves ${pc(shape.smooth)} --spacing ${pc(shape.space)} --ends ${shape.cap}` : LINE_SHAPES.find((x) => sameShape(x.shape, shape))?.value ?? at;
  return `npx kubai-icons-style@latest ${what}`;
}
/** The style engine's version: ENGINE_VERSION in styles/line/styles.mjs. */
export const ENGINE_VERSION = "0.2.0";
/** The icons as the packages ship them; any other shape is drawn by the engine (line-shape.ts). */
export const isRound = (shape: LineShape) => sameShape(shape, ROUND);
