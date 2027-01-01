// Copyright (c) 2026 Kubai087. Licensed under the Kubai Style Engine License; see licenses/LICENSE-ENGINE.
// Draws a line icon in any shape with the kubai-line skill's engine, as markup the package runtime
// can show and animate. Not part of the runtime: tools/build.mjs bundles it for the command line
// (cli.js, the package kubai-icons-style) and for the site's worker (site/src/lib/line-shape.worker.js).
import { render } from "../../../styles/line/kit.mjs";
import { ICONS } from "../../../styles/line/icons.mjs";
import { styleAt } from "../../../styles/line/styles.mjs";
import { LINE_INKS, lineGeo, shapedMarkup } from "../../core/src/line.js";

// One style object per shape: the engine keeps what it has worked out by the object it is given.
let last = { key: "", style: null };
const styleOf = (shape) => {
  const key = JSON.stringify(shape);
  if (key !== last.key) last = { key, style: styleAt(shape) };
  return last.style;
};

/**
 * One icon at stroke s in a variant and shape. Without `still`, the inner markup of an icon module
 * (ids as __K__, parts tagged for the motion, colours from CSS; data-made names its variant). With still: { color, size, badge },
 * a standalone SVG file in fixed colours.
 */
export function drawShaped({ name, variant, s, shape, still, geo = lineGeo(s) }) {
  const o = { s, geo, variant, style: styleOf(shape) };
  if (still) return render(ICONS[name], { ...o, id: name, size: still.size, color: still.color, tones: still.badge ? { badge: () => still.badge } : {} });
  return render(ICONS[name], { ...o, id: "__K__", motion: true, color: LINE_INKS.dark, tones: LINE_INKS })
    .replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "").replace('<g data-l="all"', variant === "outline" ? "$&" : `$& data-made="${variant}"`);
}

/** The strokes a shaped icon's geometry is kept at, as in icons-line/ (GEO in tools/line-import.mjs), each with
 * pairs of strokes it is drawn at to learn how its numbers follow the stroke: the first pair drawn alike. */
const KEPT = [
  [2, 2, [[1.75, 2.25], [2, 2.25], [1.75, 2], [1.8, 1.95], [2.05, 2.2]]],
  [1.5, 1.5, [[1.25, 1.5], [1.5, 1.7], [0.5, 1], [1.3, 1.45], [1.55, 1.7]]],
  [2.5, 2.5, [[2.25, 2.75], [2.5, 2.75], [2.3, 2.45], [2.55, 2.7], [2.75, 3]]]
];
/** Strokes between those, with the geometry each is drawn with. A line's end can stop short at one stroke and
 * run on under its neighbour at another: an icon that does is kept at these strokes too. */
const BETWEEN = [
  [1, 1.5, [[0.75, 1], [1, 1.2], [0.5, 1], [0.95, 1.05]]],
  [1.75, 2, [[1.75, 1.95], [1.7, 1.75], [1.75, 1.8]]],
  [3, 2.5, [[2.75, 3], [3, 3.25], [2.95, 3.05]]]
];
/** How far from a kept stroke it is drawn when none of its pairs is alike: a line's end held back to its end
 * point has a point less from some stroke on, and where that is right beside the kept one every pair spans it.
 * The numbers are then learnt on one side of the stroke, ever closer to it. */
const BESIDE = [0.1, 0.05, 0.025, 0.01];
const NUMBER = /-?\d+(?:\.\d+)?(?:e-?\d+)?/g;
const short = (v) => String(+(+v).toFixed(3));

/**
 * A whole icon in a shape, for a project to keep: { p, t }. t[variant][stroke] is the icon's markup
 * with the geometry of one of the kept strokes, with each path as {p<index>} into p and each number
 * that follows the stroke s as {a,b} for a + b * s. shapedMarkup (line.js) fills it in.
 */
export function shapeIcon(name, shape) {
  const p = [], seen = new Map(), t = {};
  // The numbers of the drawing as lines through two strokes near the kept one. The first pair whose
  // lines pass through the drawing at that stroke itself is taken; a part that moves by a step
  // between two strokes puts them off, so failing that the pair that comes nearest.
  const slotted = (at, stroke, pairs) => {
    const is = at(stroke), v0 = is.match(NUMBER).map(Number), plain = is.replace(NUMBER, "0");
    let best = null, least = Infinity;
    const learn = ([lo, hi]) => {
      const A = at(lo), b = at(hi);
      if (A.replace(NUMBER, "0") !== b.replace(NUMBER, "0")) return false;
      const B = b.match(NUMBER);
      let i = 0, off = A.replace(NUMBER, "0") === plain ? 0 : 1e6;
      const made = A.replace(NUMBER, (v) => {
        const w = B[i], k = (w - v) / (hi - lo);
        if (off < 1e6) off = Math.max(off, Math.abs(+v + k * (stroke - lo) - v0[i]));
        i++;
        return w === v ? (v.includes(".") ? short(v) : v) : `{${short(v - k * lo)},${short(k)}}`;
      });
      if (off < least) [best, least] = [made, off];
      return off <= 0.02;
    };
    if (!pairs.some(learn) && best === null) BESIDE.some((d) => learn([stroke - d, stroke]) || learn([stroke, stroke + d]));
    if (best === null) throw new Error(`${name} is not drawn alike at any two strokes`);
    return best;
  };
  const numbers = (m) => m.match(NUMBER).map(Number);
  for (const variant of ["outline", "line-duo", "fill", "solid-tint"]) {
    t[variant] = {};
    const draw = (geo) => (s) => drawShaped({ name, variant, s, geo, shape });
    const keep = ([stroke, geo, pairs]) => {
      t[variant][stroke] = slotted(draw(geo), stroke, pairs).replace(/ d="([^"]+)"/g, (_, d) => {
        if (!seen.has(d)) seen.set(d, p.push(d) - 1);
        return ` d="{p${seen.get(d)}}"`;
      });
    };
    KEPT.forEach(keep);
    const more = BETWEEN.filter(([s, geo]) => {
      const is = draw(geo)(s), would = shapedMarkup({ p, t }, { s, variant }), a = numbers(is), b = numbers(would);
      return a.length !== b.length || is.replace(NUMBER, "0") !== would.replace(NUMBER, "0") || a.some((v, i) => Math.abs(v - b[i]) > 0.02);
    });
    more.forEach(keep);
  }
  return { p, t };
}
export { shapeAt, ENGINE_VERSION } from "../../../styles/line/styles.mjs";
