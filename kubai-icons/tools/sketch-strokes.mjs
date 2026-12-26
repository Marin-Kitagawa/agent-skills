// An icon's strokes as someone would draw them, for sketch search: the middle of each line or the
// outline of each shape, without the parts that stand hidden behind another. The site compares a drawing with them
// point by point (site/src/lib/sketch-shape.ts).
import { flatten } from '../styles/line/ends.mjs';

/** Steps along each side of an icon: finer than anyone draws, and few enough that a number packs into one character. */
export const STROKE_GRID = 90;
const STEP = 0.25;
const TOLERANCE = 0.12;
/** How far past the canvas a part may reach and still count, rather than be cut off there. */
const EDGE = 0.5;

const multiply = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
function matrixOf(tf) {
  let m = [1, 0, 0, 1, 0, 0];
  for (const [, name, args] of (tf || '').matchAll(/([a-z]+)\(([^)]*)\)/gi)) {
    const a = args.trim().split(/[\s,]+/).map(Number);
    if (name === 'matrix') m = multiply(m, a);
    else if (name === 'translate') m = multiply(m, [1, 0, 0, 1, a[0], a[1] || 0]);
    else if (name === 'scale') m = multiply(m, [a[0], 0, 0, a[1] ?? a[0], 0, 0]);
    else if (name === 'skewX') m = multiply(m, [1, 0, Math.tan((a[0] * Math.PI) / 180), 1, 0, 0]);
    else if (name === 'skewY') m = multiply(m, [1, Math.tan((a[0] * Math.PI) / 180), 0, 1, 0, 0]);
    else if (name === 'rotate') {
      const r = (a[0] * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r), x = a[1] || 0, y = a[2] || 0;
      m = multiply(m, [c, s, -s, c, x - c * x + s * y, y - s * x - c * y]);
    } else throw new Error(`sketch strokes: unknown transform "${name}"`);
  }
  return m;
}
const polylines = (path, [a, b, c, d, e, f]) => {
  return flatten(path).map((p) => p.map(([x, y]) => [a * x + c * y + e, b * x + d * y + f]));
};
const inside = (polys, x, y) => {
  let odd = false;
  for (const p of polys) for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i], [xj, yj] = p[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) odd = !odd;
  }
  return odd;
};
/** Points close enough together that a stroke can be cut where another part covers it. */
const dense = (p) => p.flatMap(([x, y], i) => {
  if (!i) return [[x, y]];
  const [px, py] = p[i - 1], n = Math.max(1, Math.ceil(Math.hypot(x - px, y - py) / STEP));
  return Array.from({ length: n }, (_, k) => [px + ((x - px) * (k + 1)) / n, py + ((y - py) * (k + 1)) / n]);
});
function simplify(p, tolerance) {
  if (p.length < 3) return p;
  const [ax, ay] = p[0], [bx, by] = p[p.length - 1], dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy;
  let far = 0, at = 0;
  for (let i = 1; i < p.length - 1; i++) {
    const t = l ? Math.max(0, Math.min(1, ((p[i][0] - ax) * dx + (p[i][1] - ay) * dy) / l)) : 0;
    const d = Math.hypot(p[i][0] - ax - t * dx, p[i][1] - ay - t * dy);
    if (d > far) { far = d; at = i; }
  }
  return far <= tolerance ? [p[0], p[p.length - 1]] : [...simplify(p.slice(0, at + 1), tolerance).slice(0, -1), ...simplify(p.slice(at), tolerance)];
}

const nearEdge = (polys, x, y) => polys.some((p) => p.some(([ax, ay], i) => {
  if (!i) return false;
  const [bx, by] = p[i - 1], dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l)) : 0;
  return Math.hypot(x - ax - t * dx, y - ay - t * dy) < 0.3;
}));

/**
 * The visible part of each layer's lines as flat lists of x, y, x, y … on STROKE_GRID. A layer that
 * `hides` covers what lies inside it of the layers before; one with `within` shows only inside those.
 */
function visible(layers, side, top = 0) {
  const out = [];
  layers.forEach((layer, i) => {
    const covers = layers.slice(i + 1).filter((l) => l.hides);
    const onCanvas = ([x, y]) => x >= -EDGE && x <= side + EDGE && y >= top - EDGE && y <= top + side + EDGE;
    const seen = ([x, y]) => onCanvas([x, y]) && !covers.some((l) => inside(l.polys, x, y) && l.within.every((polys) => inside(polys, x, y))) && layer.within.every((polys) => inside(polys, x, y) || nearEdge(polys, x, y));
    for (const poly of layer.polys) {
      let run = [];
      const push = () => { if (run.length > 1) out.push(run); run = []; };
      for (const p of dense(poly)) { if (seen(p)) run.push(p); else push(); }
      push();
    }
  });
  const scale = STROKE_GRID / side;
  const step = (v) => Math.max(0, Math.min(STROKE_GRID, Math.round(v * scale)));
  return out.map((run) => simplify(run, (TOLERANCE * side) / 24).map(([x, y]) => [step(x), step(y - top)])
    .filter(([x, y], i, all) => !i || x !== all[i - 1][0] || y !== all[i - 1][1]).flat());
}

/** The strokes of a line icon. */
export function lineStrokes(def) {
  const layers = def.w['2'].o.filter((l) => !l.ghost && l.d).map((l) => ({ ...l, polys: polylines(l.d, matrixOf(l.tf)), hides: l.occ }));
  const byKey = new Map(layers.map((l) => [l.key, l.polys]));
  for (const l of layers) l.within = (Array.isArray(l.clip) ? l.clip : []).filter(([key, how]) => how === 'in' && byKey.has(key)).map(([key]) => byKey.get(key));
  return visible(layers, 24);
}

const UNSEEN = new Set(['defs', 'mask', 'clipPath', 'filter', 'linearGradient', 'radialGradient']);
const attributes = (text) => Object.fromEntries([...text.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
const oval = (cx, cy, rx, ry) => `M${cx - rx} ${cy}A${rx} ${ry} 0 1 1 ${cx + rx} ${cy}A${rx} ${ry} 0 1 1 ${cx - rx} ${cy}Z`;
function outlineOf(tag, a) {
  const n = (k) => Number(a[k] || 0);
  if (tag === 'path') return a.d;
  if (tag === 'circle') return oval(n('cx'), n('cy'), n('r'), n('r'));
  if (tag === 'ellipse') return oval(n('cx'), n('cy'), n('rx'), n('ry'));
  if (tag === 'rect') return `M${n('x')} ${n('y')}h${n('width')}v${n('height')}h${-n('width')}Z`;
  return null;
}

/** The outlines each clip path in the markup lets show, by its id. */
function clipsOf(markup) {
  const clips = new Map();
  for (const [, head, body] of markup.matchAll(/<clipPath([^>]*)>([\s\S]*?)<\/clipPath>/g)) {
    const polys = [...body.matchAll(/<([a-zA-Z]+)([^>]*?)\/?>/g)].flatMap(([, tag, text]) => { const a = attributes(text), d = outlineOf(tag, a); return d ? polylines(d, matrixOf(a.transform)) : []; });
    if (polys.length) clips.set(attributes(head).id, polys);
  }
  return clips;
}

/** The outlines of an icon made of filled shapes, from its still markup drawn on a grid of `side` that starts at `top`. */
export function shapeStrokes(markup, side, top = 0) {
  const layers = [], seen = new Set(), stack = [], clips = clipsOf(markup);
  let matrix = [1, 0, 0, 1, 0, 0], faint = false, within = [], skip = 0;
  // A clip is drawn in the space of the element it is set on.
  const clipped = (a, at) => {
    const polys = clips.get(/#([^)"']+)/.exec(a['clip-path'] ?? '')?.[1]);
    return polys ? [...within, polys.map((p) => p.map(([x, y]) => [at[0] * x + at[2] * y + at[4], at[1] * x + at[3] * y + at[5]]))] : within;
  };
  for (const [, close, tag, text, single] of markup.matchAll(/<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>/g)) {
    if (UNSEEN.has(tag)) { if (close) skip--; else if (!single) skip++; continue; }
    if (skip) continue;
    if (tag === 'g') {
      if (close) ({ matrix, faint, within } = stack.pop());
      else if (!single) {
        const a = attributes(text);
        stack.push({ matrix, faint, within });
        matrix = multiply(matrix, matrixOf(a.transform));
        within = clipped(a, matrix);
        faint ||= Number(a.opacity ?? 1) < 0.5;
      }
      continue;
    }
    const a = attributes(text), d = close ? null : outlineOf(tag, a);
    if (!d || faint || Number(a.opacity ?? 1) < 0.5) continue;
    const at = multiply(matrix, matrixOf(a.transform)), key = d + at;
    if (seen.has(key)) continue;  // a shape and its rim are one outline
    seen.add(key);
    layers.push({ polys: polylines(d, at), hides: a.fill !== 'none', within: clipped(a, at) });
  }
  return visible(layers, side, top);
}

// One character a number: printable ASCII without the space, the quote and the backslash.
const CHARS = Array.from({ length: 92 }, (_, i) => String.fromCharCode(35 + i)).filter((c) => c !== '\\');
/** Strokes as text for the site (unpackStrokes in site/src/lib/sketch-engine.ts): the steps from point to point, counted round the grid. */
export const packStrokes = (strokes) => strokes.map((flat) => flat.map((v, i) => CHARS[(v - (flat[i - 2] ?? 0) + CHARS.length) % CHARS.length]).join('')).join(' ');
