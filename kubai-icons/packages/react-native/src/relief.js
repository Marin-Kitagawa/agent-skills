// The soft shadow and the edge light of the layered icons, drawn with plain paths. On the web they
// are SVG filters (blur, offset, overlay); react-native-svg works a filter out pixel by pixel on
// Android, too slowly for a list of moving icons. Every layered icon uses the same two filters:
//   sh  a shadow 2 below, blurred by 2, 21% strong
//   hi  a white light 0.7 deep along the edges that face up, blurred by 0.35, 50% strong
// A few see-through steps stand in for each blur. Their offsets and strengths are a least-squares
// fit to the blurred edge, over all the directions an edge can face.
import { channels, hex, paint } from './paint.js';
import { matrix, multiply, overlaps, pathBox, shift, shapePath } from './path.js';

// [down, spread, strength]. The shadow of a filled shape: a stroke this far to both sides, or with
// no spread the shape itself. The first unit outside the shape lies under its outline.
const FILL_SHADOW = [[2, 0, 0.0503], [2, 1, 0.0317], [2, 2, 0.0314], [2, 3.5, 0.0178]];
// The shadow of a stroke: the stroke, this much wider on both sides.
const STROKE_SHADOW = [[2, 0, 0.0693], [2, 1.5, 0.0465], [2, 3, 0.028]];
// The light on a filled shape: the part of it that the same shape moved down does not cover, or
// with a spread the edge itself.
const LIGHT = [[0.8, 0, 0.2061], [0.4, 0, 0.2124], [0.5, 0.5, 0.11]];

/** 'sh', 'hi' or null: the filter an element asks for. */
export const relief = (node) => /^url\(#(sh|hi)-/.exec(node.attrs.filter ?? '')?.[1] ?? null;

/** How much of its strength a shadow keeps under something this narrow, blurred by 2. */
const keep = (width) => Math.sqrt(1 - Math.exp((-width * width) / 25));

/** The shapes in a filtered element: path data, the way to the element's own units, stroke width (0 for a fill). */
function shapes(host) {
  const out = [], under = {};
  const visit = (n, m, opacity) => {
    const { attrs } = n;
    if (n !== host || n.tagName !== 'g') {
      if (attrs.transform) m = multiply(m, matrix(attrs.transform));
      opacity *= Number(attrs.opacity ?? 1);
    }
    if (n.children.length) { for (const c of n.children) visit(c, m, opacity); return; }
    const d = shapePath(n.tagName, attrs);
    if (!d || !opacity) return;
    const width = attrs.fill === 'none' ? Number(attrs['stroke-width'] ?? 1) : 0;
    // The seam filler under a fill makes the fill itself that much larger.
    if ('data-under' in attrs) { under[attrs['data-under']] = width / 2; return; }
    out.push({ n, d, m, width, opacity, scale: Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])) || 1 });
  };
  visit(host, [1, 0, 0, 1, 0, 0], 1);
  for (const s of out) s.grown = under[s.n.attrs['data-over']] ?? 0;
  return out;
}

/** The transform `m` after a move of `dy` straight down in the element's own units. */
const lowered = (m, dy) => [m[0], m[1], m[2], m[3], m[4], m[5] + dy];
const rounded = (n) => ({ strokeLinejoin: 'round', strokeLinecap: n.attrs['stroke-linecap'] ?? 'butt' });

/** The box round a shape in the element's own units, or null. */
function boxOf({ d, m, width, scale }) {
  const b = pathBox(d), more = (width * scale) / 2;
  if (!b) return null;
  const at = [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]].map(([x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]);
  const xs = at.map((p) => p[0]), ys = at.map((p) => p[1]);
  return [Math.min(...xs) - more, Math.min(...ys) - more, Math.max(...xs) + more, Math.max(...ys) + more];
}

/** What to draw below an element for its shadow: a list of props for <Path>. */
export function shadow(host, vars) {
  const { color } = paint('color-mix(in srgb,var(--ki-c,currentColor) 67.8%,#fff)', vars), out = [];
  const all = shapes(host).map((s) => ({ ...s, box: boxOf(s) })).filter((s) => s.box);
  // The shapes share one shadow, so what lies on a larger one adds nothing to it.
  const inside = (a, b) => a[0] >= b[0] && a[1] >= b[1] && a[2] <= b[2] && a[3] <= b[3];
  const seen = all.filter((s, i) => !all.some((t, j) => i !== j && t.opacity >= s.opacity && inside(s.box, t.box) && (j < i || !inside(t.box, s.box))));
  for (const { n, d, m, width, opacity, scale, grown, box } of seen) {
    const across = width * scale || Math.min(box[2] - box[0], box[3] - box[1]), strength = keep(across) * opacity;
    for (const [dy, spread, alpha] of width ? STROKE_SHADOW : FILL_SHADOW) {
      const wide = width ? width + (2 * spread) / scale : (2 * (spread && spread + grown)) / scale;
      out.push({
        d, transform: lowered(m, dy), fillRule: n.attrs['fill-rule'], clipPath: n.attrs['clip-path'],
        ...(wide ? { fill: 'none', stroke: color, strokeWidth: wide, strokeOpacity: alpha * strength, ...rounded(n) } : { fill: color, fillOpacity: alpha * strength })
      });
    }
  }
  return out;
}

/**
 * The filter lays white over the shape with the `overlay` blend, which doubles a dark channel and
 * turns a light one white.
 */
function lit(color) {
  const c = channels(color);
  return c ? hex({ r: Math.min(255, 2 * c.r), g: Math.min(255, 2 * c.g), b: Math.min(255, 2 * c.b) }) : '#ffffff';
}
function colorOf(n, root, vars) {
  const style = n.attrs.style ?? '', name = n.attrs.fill === 'none' ? 'stroke' : 'fill';
  const value = new RegExp(`(?:^|;)${name}:([^;]+)`).exec(style)?.[1] ?? n.attrs[name] ?? '#fff';
  const id = /^url\(#(.+)\)$/.exec(value)?.[1];
  if (!id) return paint(value, vars).color;
  const stop = root.querySelector(`[id="${id}"]`)?.children[0];
  return stop ? paint(/stop-color:([^;]+)/.exec(stop.attrs.style ?? '')?.[1] ?? stop.attrs['stop-color'] ?? '#fff', vars).color : '#ffffff';
}

/**
 * What to draw on top of an element for its light, as a list of
 *   { path, clip }        a path, and the shape it must stay inside, if any. A shape with an outline
 *                         needs none: the outline is drawn later and covers what lies outside.
 *   { path, mask }        for a stroke and for a shape made of overlapping pieces, whose uncovered
 *                         part is no path of its own: `path` through a mask of these paths.
 */
export function light(host, root, vars) {
  const outlines = new Set(root.querySelectorAll('[mask]').map((n) => n.attrs.d)), out = [];
  for (const { n, d, m, width, opacity, grown } of shapes(host)) {
    const fill = lit(colorOf(n, root, vars)), rule = n.attrs['fill-rule'];
    // Straight down, in the units of the path.
    const det = m[0] * m[3] - m[1] * m[2], scale = Math.sqrt(Math.abs(det)) || 1;
    const down = (dy) => [(-m[2] * dy) / det, (m[0] * dy) / det];
    if (width || (rule !== 'evenodd' && overlaps(d))) {
      const lay = (dy, color) => {
        const [x, y] = down(dy), transform = [1, 0, 0, 1, x, y];
        return width ? { d, transform, fill: 'none', stroke: color, strokeWidth: width, ...rounded(n) } : { d, transform, fill: color };
      };
      const mask = [lay(0, '#5f5f5f')];
      if (grown < 0.4) mask.push(lay(0.4 - grown, '#353535'));
      mask.push(lay(0.8 - grown, '#000000'));
      const { transform, ...whole } = lay(0, fill);
      out.push({ mask, path: whole, transform: m, opacity });
      continue;
    }
    const clip = outlines.has(d) ? n.attrs['clip-path'] : { d, rule };
    for (const [dy, spread, alpha] of LIGHT) {
      const by = dy - (spread ? 0 : grown);
      if (by <= 0 || (spread && grown)) continue;
      out.push({
        clip, transform: m,
        path: spread
          ? { d, transform: [1, 0, 0, 1, ...down(by)], fill: 'none', stroke: fill, strokeWidth: (2 * spread) / scale, strokeOpacity: alpha * opacity }
          : { d: d + shift(d, ...down(by)), fill, fillRule: 'evenodd', fillOpacity: alpha * opacity }
      });
    }
  }
  return out;
}
