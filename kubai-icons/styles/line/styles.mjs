// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Styles of the line set: one set of drawings, told how round to be. A style is a set of values
// that kit.mjs and smooth.mjs read while an icon is drawn (render(icon, { style }) or
// layersOf(icon, s, variant, style)); any value left out keeps the designed one.
//
//   corner  how each designed corner radius (centre line) is mapped:
//             scale  multiplies it
//             max    the largest it may become (Lucide keeps rectangles at 2)
//             min    the least a corner is taken down to; a smaller designed one stays as it is
//             levels the radii a style keeps to (Lucide keeps to about two)
//             uniform how far each radius is drawn onto the nearest level: 0 not at all, 1 onto it
//             step   rounds the result (0: no rounding)
//             shape  a corner whose curve takes more than this share of the shorter edge beside
//                    it makes the form itself (a leaf, a glove) and keeps its radius, where the
//                    curve is large enough to be one (FORM in smooth.mjs)
//             tip    a corner sharper than this many degrees (a star's point) keeps its radius:
//                    made square, it would reach far past where its curve turned
//             hold   the share of its radius such a tip keeps (default 1); 0 makes it square like
//                    any other corner, and values between let go of it by degrees
//             point  with join 'miter': a corner sharper than this many degrees is cut flat
//                    where a round join would end, instead of running out to a long point
//                    (a pencil's tip, a lightning bolt's ends). Set miter a little past it (2.7 for 45: a
//                    squared corner is written to a thousandth, which turns its join a few degrees)
//           A corner whose radius already takes its whole edge (a capsule's end) stays round.
//   smooth  how the corner curve meets the straight edge:
//             run    1 is a plain circular arc; 1.8 starts the curve 1.8 x the tangent length
//                    before the corner, the way the set is designed
//             c1     the first control point, as a share of the tangent length
//   cap     how a line ends: 'flat' (a free end is square, as long as the round end was, and an
//           end that joins another stroke stops at its end point, inside that stroke); 'square'
//           and 'butt' make every end the one or the other; otherwise round
//   fit     true: the icon is kept in the box its ink was designed for. Sharper corners and
//           joins reach farther (a diamond's tips); the whole icon is then drawn smaller about
//           the middle of that box, every part alike, with the stroke as wide as ever
//   miter   with join 'miter', how long a point may be, in half strokes from its corner (the
//           stroke-miterlimit): 2 squares corners of 60 degrees and wider, 4 those of 29 (a
//           star's points are 36); a sharper corner is cut off flat. Default 2
//   join    'miter': strokes, fills and the bands cut round parts meet at a point (bevelled past
//           60 degrees); otherwise round
//   space   the clear space round parts that cross or sit inside one another:
//             gap      [k, c]: the band cut round a crossing part is k x stroke + c
//             clear    [up to regular, heavier]: the least space between separate parts
//             counter  what a detail inside an outline keeps on top of clear
//             dot      a solid dot's radius as a share of the stroke
//             near     how far the parts beside each other come closer: 0 as designed, 1 by half a
//                      unit, as much as the band cut round a part narrows (spacing.mjs)
//
// Round arcs drawn by hand inside an icon (a cloud, a head, a heart) are shapes, not corners, and
// keep their curve in every style.

/**
 * The version of the style engine, apart from the icon set's own: raise it whenever the same style value
 * draws icons differently, and note the change in CHANGELOG.md. The site shows it, and `npx kubai-icons-style`
 * writes it into the file it makes, so any drawing can be traced to the engine that made it.
 */
export const ENGINE_VERSION = '0.2.0';

export const STYLES = {
  /** As designed: large, smoothed corners. */
  round: null,
  /** Between the two: smaller corners, shorter smoothing. */
  neutral: {
    corner: { scale: 0.8, max: 2.75, min: 0.5, step: 0.25, shape: 0.4, tip: 60 },
    smooth: { run: 1.4 },
    fit: true
  },
  /** Close to the common business sets: small circular corners, two sizes of them, tighter spacing. */
  crisp: {
    corner: { scale: 0.6, max: 2, min: 0.5, step: 0.25, shape: 0.4, tip: 60, levels: [0.5, 1, 2], uniform: 1 },
    smooth: { run: 1 },
    fit: true,
    space: { gap: [0.25, 0.75], clear: [1, 1], near: 1 }
  },
  /**
   * Square corners and plain circular curves; strokes meet at a point and end flat. A corner keeps its radius
   * only where the form needs it: a capsule's end, a curve that makes the shape (a leaf, a glove).
   */
  sharp: {
    corner: { max: 0, shape: 0.4, tip: 0, point: 44.5 },
    smooth: { run: 1 },
    join: 'miter',
    miter: 2.7,
    cap: 'flat',
    fit: true,
    space: { gap: [0.25, 0.75], clear: [1, 1], near: 1 }
  }
};

// The largest radius along the axis from square (0) to as designed (1): no limit at 1, 2.75 at 0.8
// (neutral), 2 at 0.6 (crisp), then straight down to 0. Without a step anywhere.
const largest = (t) => (t >= 1 ? Infinity : t > 0.8 ? (2.75 * 0.2) / (1 - t) : t > 0.6 ? 2 + (0.75 * (t - 0.6)) / 0.2 : (2 * t) / 0.6);
/**
 * A style at any point between round and sharp, one value per element from 1 (as designed) to 0:
 *   corner  how round the corners are: 1 as designed, 0 square
 *   smooth  how far the corner curve runs into the straight edge (0: a plain circular arc)
 *   space   how much clear space parts keep (0: the tight spacing of crisp and sharp)
 *   cap     'round' or 'flat': how lines end and meet (STYLES above). Round ends go with round
 *           joins, flat ends with joins that meet at a point. It is a choice, not a value: a stroke
 *           has no end between round and flat. ('square' and 'butt' make every end the one or the
 *           other, for comparing.)
 * A number sets the first three. The values change without steps, and the named styles lie on the
 * way: neutral is close to PRESETS.neutral, crisp to PRESETS.crisp (both also round each radius to
 * a step, which an axis cannot), and sharp is PRESETS.sharp.
 */
export function styleAt(v) {
  const { corner = 1, smooth = corner, space = corner, cap = 'round', fit = true } = typeof v === 'number' ? { corner: v } : v;
  const t = (x) => Math.max(0, Math.min(1, x)), c = t(corner), low = Math.min(1, c / 0.6);
  if (!['round', 'flat', 'square', 'butt'].includes(cap)) throw new Error(`No line end named ${cap}.`);
  if (c === 1 && t(smooth) === 1 && t(space) === 1 && cap === 'round') return null;
  return {
    corner: { scale: c, ...(c < 1 ? { max: largest(c) } : {}), min: 0.5 * low, shape: 0.4, tip: 60, hold: low, point: 44.5 },
    smooth: { run: 1 + 0.8 * t(smooth) },
    ...(cap === 'round' ? {} : { join: 'miter', miter: 2.7, cap }),
    ...(fit ? { fit: true } : {}),
    // the band cut round a part, the least clear space and the parts beside each other tighten together
    // (closer, the band follows the stroke less: a light one would leave scraps beside it)
    space: { gap: [0.25 + 0.25 * t(space), 0.75], clear: [1 + 0.5 * t(space), 1 + 0.25 * t(space)], near: 1 - t(space) }
  };
}

/** The named styles as points on the axis (styleAt). */
export const PRESETS = {
  round: { corner: 1, smooth: 1, space: 1, cap: 'round' },
  neutral: { corner: 0.8, smooth: 0.5, space: 1, cap: 'round' },
  crisp: { corner: 0.6, smooth: 0, space: 0, cap: 'round' },
  sharp: { corner: 0, smooth: 0, space: 0, cap: 'flat' }
};

// Where the named styles lie on the one scale from round (0) to sharp (100) that sets everything together.
const STOPS = [[0, PRESETS.round], [33, PRESETS.neutral], [67, PRESETS.crisp], [100, PRESETS.sharp]];
/**
 * The values styleAt takes at a point of that scale: between two named styles, in proportion. Line ends
 * have no point between: they are flat from half way between crisp and sharp.
 */
export function shapeAt(v) {
  const x = Math.max(0, Math.min(100, v)), i = Math.max(1, STOPS.findIndex(([at]) => x <= at)), [a, A] = STOPS[i - 1], [b, B] = STOPS[i], k = (x - a) / (b - a);
  const mix = (key) => +(A[key] + (B[key] - A[key]) * k).toFixed(3);
  return { corner: mix('corner'), smooth: mix('smooth'), space: mix('space'), cap: x >= 84 ? 'flat' : 'round' };
}

// at-50 names styleAt(0.5) and at-0-flat styleAt({ corner: 0, cap: 'flat' }), for LINE_STYLE
// and check.mjs --style
const AT = /^at-(\d{1,3})(?:-(round|flat|square|butt))?$/;
export const hasStyle = (s) => s in STYLES || (AT.test(s) && +s.match(AT)[1] <= 100);
/** A style by name (one of STYLES, or at-0 to at-100, with -flat, -square or -butt for the line ends), or a style object as given. */
export const styleOf = (s) => (typeof s === 'string' ? (s in STYLES ? STYLES[s] : AT.test(s) ? styleAt({ corner: +s.match(AT)[1] / 100, cap: s.match(AT)[2] ?? 'round' }) : null) : s) ?? null;
