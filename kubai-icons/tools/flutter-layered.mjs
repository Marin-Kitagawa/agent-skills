// The layered icons for the Flutter package, as drawings and keyframes (tools/flutter.mjs).
//
// A layered icon's motion is code, so it is rendered at keyframes along the hover: an interval is
// split until straight interpolation between its ends stays within TOL canvas units of what the
// icon draws. SVG masks are written as the shapes they cut away, and text as outlines, so the
// package draws neither. The icons are shared out over worker threads that run this file.
import fs from 'node:fs';
import os from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { loadIcons } from './registry.mjs';
import { renderInner, parse } from '../packages/core/src/render.js';
import { PHASE, unease } from '../packages/core/src/motion.js';

const TOL = 0.04, MIN_DEPTH = 2;
// The motion is quick at first and slow at the end, so how fine the keyframes may get is measured
// on the clock: no interval passes in less than this share of the motion's 460 ms.
const SHORTEST = 1 / 100;
// A scale moves the edge of a shape by itself times the shape's size, up to about this many units.
const REACH = 12;
const f3 = (n) => +(+n).toFixed(3);

// ---------- Markup to drawing ----------
const glyphs = JSON.parse(fs.readFileSync(new URL('../packages/go/glyphs.json', import.meta.url), 'utf8'));

/** The outline of a <text> element, as path data. */
function textPath(el, style) {
  const text = el.children.filter((c) => typeof c === 'string').join(''), k = +(style['font-size'] || 16) / 1000;
  const chars = [...text].map((ch) => {
    if (!glyphs[ch]) throw new Error(`no glyph for "${ch}" in packages/go/glyphs.json: add it to packages/mygo/gen/glyphs`);
    return glyphs[ch];
  });
  const width = chars.reduce((s, g) => s + g.advance * k, 0), anchor = style['text-anchor'];
  let pen = +(el.getAttribute('x') || 0) - (anchor === 'middle' ? width / 2 : anchor === 'end' ? width : 0), d = '';
  const y = +(el.getAttribute('y') || 0);
  for (const g of chars) {
    const x = pen;
    d += g.d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, gx, gy) => `${f3(x + gx * k)} ${f3(y + gy * k)}`);
    pen += g.advance * k;
  }
  return d;
}

const INHERITED = ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'stroke-dashoffset',
  'fill-rule', 'fill-opacity', 'stroke-opacity', 'font-size', 'font-weight', 'text-anchor'];
const HANDLED = new Set([...INHERITED, 'd', 'x', 'y', 'width', 'height', 'cx', 'cy', 'r', 'rx', 'ry', 'transform', 'opacity',
  'filter', 'mask', 'clip-path', 'clip-rule', 'pathLength', 'font-family', 'id', 'class', 'style']);
const urlId = (v) => (/^url\(#([^)]+)\)$/.exec(v || '') || [])[1];

/**
 * An icon at one moment as a plain drawing: { g: gradients, k: nodes }. A node is a group (k) or a
 * shape (d path, c circle, e ellipse or r rectangle); its other keys are
 *   t transform, o opacity, f fill, s stroke, w stroke width, cp and j round cap and join,
 *   da and do dash and offset, pl path length, fo and so fill and stroke opacity, eo even-odd,
 *   ol the inside of the shape itself is cut away, x shapes cut away, cl shapes clipped to,
 *   m a gradient mask, sh the drop shadow, hi the light along the top edge.
 * A paint is a colour token (see colour()) or @i, gradient i. Every number goes through num(),
 * which records it and leaves a mark, ~index;, in its place.
 */
function drawing(markup, name, num) {
  const tree = parse(markup), ids = new Map();
  const index = (n) => { for (const c of n.children) if (typeof c !== 'string') { const id = c.getAttribute('id'); if (id) ids.set(id, c); index(c); } };
  index(tree);
  const fail = (what) => { throw new Error(`${name}: tools/flutter.mjs cannot draw ${what}`); };
  const colour = (v) => {
    let m;
    if ((m = /^\{t#([0-9A-F]{6})([ce])\}$/i.exec(v))) return m[2] + m[1];
    if ((m = /^\{t#([0-9A-F]{6})b#([0-9A-F]{6})\}$/i.exec(v))) return `b${m[1]}${m[2]}`;
    if ((m = /^\{p(\{.+\})\}$/.exec(v))) return `p${colour(m[1])}`;
    if (v === '{w}') return 'w';
    if ((m = /^#([0-9A-F]{6})$/i.exec(v))) return `#${m[1]}`;
    if ((m = /^#([0-9A-F])([0-9A-F])([0-9A-F])$/i.exec(v))) return `#${m[1]}${m[1]}${m[2]}${m[2]}${m[3]}${m[3]}`;
    return fail(`the colour ${v}`);
  };
  const gradients = [], gradientAt = new Map();
  const gradient = (id) => {
    if (!gradientAt.has(id)) {
      const g = ids.get(id);
      if (!g || g.tag !== 'linearGradient' || g.getAttribute('gradientUnits') || g.getAttribute('gradientTransform')) fail(`the paint #${id}`);
      const v = ['x1', 'y1', 'x2', 'y2'].map((k) => g.getAttribute(k)).join(' ');
      if (v !== '0 0 0 1') fail(`a gradient that is not vertical (#${id})`);
      gradientAt.set(id, gradients.length);
      gradients.push(g.children.flatMap((s) => [num(s.getAttribute('offset')), colour(s.getAttribute('stop-color'))]));
    }
    return `@${gradientAt.get(id)}`;
  };
  const paint = (v) => (!v || v === 'none' ? null : urlId(v) ? gradient(urlId(v)) : colour(v));
  const geometry = (el, style) => {
    const v = (...keys) => num(keys.map((k) => el.getAttribute(k) || 0).join(' '));
    switch (el.tag) {
      case 'path': return el.getAttribute('d') ? { d: num(el.getAttribute('d'), true) } : null;
      case 'text': return { d: num(textPath(el, style), true) };
      case 'circle': return { c: v('cx', 'cy', 'r') };
      case 'ellipse': return { e: v('cx', 'cy', 'rx', 'ry') };
      case 'rect': return { r: num(['x', 'y', 'width', 'height'].map((k) => el.getAttribute(k) || 0).concat(el.getAttribute('rx') || el.getAttribute('ry') || 0).join(' ')) };
      default: return fail(`<${el.tag}>`);
    }
  };
  const outlines = (list, rule) => list.flatMap((el) => {
    const g = geometry(el, {});
    if (!g) return [];
    return [{
      ...g, ...(el.getAttribute(rule) === 'evenodd' ? { eo: 1 } : {}),
      ...(el.getAttribute('transform') ? { t: num(el.getAttribute('transform')) } : {})
    }];
  });
  // Every mask is white but for the black shapes it cuts away, or one vertical fade.
  const mask = (el, out) => {
    const m = ids.get(urlId(el.getAttribute('mask')));
    const [ground, ...cuts] = m.children;
    if (ground.tag !== 'rect') fail('a mask without a ground');
    const fade = urlId(ground.getAttribute('fill'));
    if (fade) {
      const g = ids.get(fade);
      if (cuts.length || g.getAttribute('gradientUnits') !== 'userSpaceOnUse' || g.getAttribute('x1') !== g.getAttribute('x2')) fail('this mask');
      const grey = (c) => { const [r, gr, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); if (r !== gr || r !== b) fail('a coloured mask'); return f3(r / 255); };
      out.m = num([g.getAttribute('y1'), g.getAttribute('y2'), ...g.children.flatMap((s) => [s.getAttribute('offset'), grey(`#${colour(s.getAttribute('stop-color')).slice(1)}`)])].join(' '));
      return;
    }
    if (ground.getAttribute('fill') !== '#fff' || cuts.some((c) => c.getAttribute('fill') !== '#000' || c.getAttribute('stroke') || c.getAttribute('opacity'))) fail('this mask');
    if (cuts.length === 1 && cuts[0].tag === 'path' && cuts[0].getAttribute('d') === el.getAttribute('d') && !cuts[0].getAttribute('transform')) { out.ol = 1; return; }
    const x = outlines(cuts, 'fill-rule');
    if (x.length) out.x = x;
  };
  const node = (el, inherited) => {
    if (['defs', 'mask', 'clipPath', 'linearGradient', 'filter', 'title'].includes(el.tag)) return null;
    for (const k of el.attrs.keys()) if (!HANDLED.has(k) && !k.startsWith('data-')) fail(`the attribute ${k}`);
    const style = { ...inherited };
    for (const k of INHERITED) if (el.getAttribute(k) !== null) style[k] = el.getAttribute(k);
    const out = {}, a = (k) => el.getAttribute(k);
    if (a('transform')) out.t = num(a('transform'));
    if (a('opacity') !== null) out.o = num(a('opacity'));
    if (a('filter')) { if (/^url\(#sh-/.test(a('filter'))) out.sh = 1; else if (/^url\(#hi-/.test(a('filter'))) out.hi = 1; else fail(`the filter ${a('filter')}`); }
    if (a('mask')) mask(el, out);
    if (a('clip-path')) out.cl = outlines(ids.get(urlId(a('clip-path'))).children, 'clip-rule');
    if (el.tag === 'g') {
      out.k = el.children.filter((c) => typeof c !== 'string').map((c) => node(c, style)).filter(Boolean);
      return out.k.length ? out : null;
    }
    const g = geometry(el, style);
    if (!g) return null;
    Object.assign(out, g);
    const fill = paint(style.fill), stroke = paint(style.stroke);
    if (fill) {
      out.f = fill;
      if (style['fill-rule'] === 'evenodd') out.eo = 1;
      if (style['fill-opacity']) out.fo = num(style['fill-opacity']);
    } else if (style['fill-rule'] === 'evenodd' && out.ol) out.eo = 1;
    if (stroke) {
      out.s = stroke;
      out.w = num(style['stroke-width'] ?? 1);
      for (const [k, key] of [['stroke-linecap', 'cp'], ['stroke-linejoin', 'j']]) {
        if (style[k] === 'round') out[key] = 1; else if (style[k] && style[k] !== 'butt' && style[k] !== 'miter') fail(`${k} ${style[k]}`);
      }
      if (style['stroke-dasharray'] && style['stroke-dasharray'] !== 'none') {
        out.da = num(style['stroke-dasharray']);
        if (style['stroke-dashoffset']) out.do = num(style['stroke-dashoffset']);
        if (a('pathLength')) out.pl = +a('pathLength');
      }
      if (style['stroke-opacity']) out.so = num(style['stroke-opacity']);
    }
    return fill || stroke ? out : null;
  };
  const k = tree.children.map((c) => node(c, { fill: 'none' })).filter(Boolean);
  return { g: gradients, k };
}

// ---------- Keyframes ----------
const NUMBER = /-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gy;

/** Text with each number replaced by its mark. Arc flags stay: they cannot be interpolated. */
function marked(value, isPath, nums) {
  const s = String(value);
  let out = '', cmd = '', arg = 0, i = 0, after = false, scale = false;
  while (i < s.length) {
    const ch = s[i];
    if (/[-.\d]/.test(ch)) {
      const flag = isPath && cmd === 'A' && (arg % 7 === 3 || arg % 7 === 4);
      let tok = ch;
      if (!flag) { NUMBER.lastIndex = i; tok = NUMBER.exec(s)[0]; }
      if (after) out += ' ';
      if (flag) out += tok; else { out += `~${nums.length};`; nums.push(+tok); nums.reach.push(scale ? REACH : 1); }
      arg++; i += tok.length; after = true;
      continue;
    }
    if (/[A-Za-z]/.test(ch)) { cmd = ch.toUpperCase(); arg = 0; }
    if (ch === '(') scale = out.endsWith('scale');
    out += ch; i++; after = false;
  }
  return out;
}

// ---------- One form for every pose ----------
// Some icons leave a transform or an opacity out while it would do nothing. Poses that differ only
// in that are written alike, so that the motion can run from one to the other.
const functions = (t) => (t ? t.match(/\w+\([^)]*\)/g) : []);
const nameOf = (fn) => fn.slice(0, fn.indexOf('('));
const marksOf = (text) => [...text.matchAll(/~(\d+);/g)].map((m) => +m[1]);

/** Calls fn(node, route) for every shape and group of a drawing. */
function eachNode(nodes, fn, route = '') {
  nodes.forEach((n, i) => { fn(n, `${route}/${i}`); if (n.k) eachNode(n.k, fn, `${route}/${i}`); });
}

/** What each node of an icon can carry, from a look at its poses: { t: functions, o }, by route. */
function forms(poses) {
  const found = new Map();
  for (const p of poses) eachNode(p.d.k, (n, route) => {
    const one = found.get(route) ?? { t: [], o: false };
    const list = functions(n.t).map((fn) => ({ name: nameOf(fn), values: marksOf(fn).map((i) => p.nums[i]) }));
    if (list.length > one.t.length) one.t = list;
    if (n.o !== undefined) one.o = true;
    found.set(route, one);
  });
  return found;
}

/** Writes a pose with everything its nodes can carry, at values that do nothing where it had none. */
function complete({ d, nums }, all) {
  const add = (n, reach = 1) => { nums.push(n); nums.reach.push(reach); return `~${nums.length - 1};`; };
  const still = ({ name, values }) => {
    const v = name === 'scale' ? values.map(() => 1) : name === 'rotate' ? [0, ...values.slice(1)] : values.map(() => 0);
    return `${name}(${v.map((n) => add(n, name === 'scale' ? REACH : 1)).join(' ')})`;
  };
  eachNode(d.k, (n, route) => {
    const form = all.get(route);
    if (!form) return;
    const own = functions(n.t), names = form.t.map((x) => x.name).join(), mine = own.map(nameOf).join();
    let { t, o, ...rest } = n;
    if (own.length < form.t.length) {
      if (names.endsWith(mine)) t = [...form.t.slice(0, form.t.length - own.length).map(still), ...own].join(' ');
      else if (names.startsWith(mine)) t = [...own, ...form.t.slice(own.length).map(still)].join(' ');
    }
    if (form.o && o === undefined) o = add(1);
    for (const k of Object.keys(n)) delete n[k];
    Object.assign(n, t === undefined ? {} : { t }, o === undefined ? {} : { o }, rest);
  });
}

/**
 * The drawing in an icon's inner markup, painted as a template, in the form the icon's poses share
 * (see forms()): { key, nums }, its JSON with a mark for every number, and the numbers in order.
 */
export function drawingOf(markup, name, all) {
  const { d, nums } = read(markup, name);
  complete({ d, nums }, all);
  // The marks are numbered anew in the order they are written in, so that like poses read alike.
  const order = [], key = JSON.stringify(d).replace(/~(\d+);/g, (_, i) => `~${order.push(+i) - 1};`);
  return { key, nums: Object.assign(order.map((i) => nums[i]), { reach: order.map((i) => nums.reach[i]) }) };
}

function read(markup, name) {
  const nums = Object.assign([], { reach: [] });
  return { d: drawing(markup, name, (value, isPath) => marked(value, isPath, nums)), nums };
}

/** An icon's inner markup part-way through its motion, as the web runtime draws it on the way. */
function frame(def, v, active, back) {
  globalThis[PHASE] = back ? { out: true, e: 1 - v } : { out: false, e: v };
  try {
    return renderInner(def, { k: 'K', progress: v, state: active ? { active: true } : {}, paint: 'template' });
  } finally {
    globalThis[PHASE] = undefined;
  }
}

const states = (def) => (def.tap ? [false, true] : [false]);

/** The form an icon's poses share. */
export function formsOf(def) {
  // Which shapes carry an outline is settled the first time an icon is drawn, so that must not
  // happen part-way through a motion.
  renderInner(def, { k: 'K', paint: 'template' });
  return forms(states(def).flatMap((active) => [false, true].flatMap((back) => Array.from({ length: 21 }, (_, i) => read(frame(def, i / 20, active, back), def.name)))));
}

function track(def, active, back, all) {
  const cache = new Map();
  const at = (v) => {
    const k = +v.toFixed(6);
    if (!cache.has(k)) cache.set(k, { v: k, ...drawingOf(frame(def, k, active, back), def.name, all) });
    return cache.get(k);
  };
  const fits = (a, b) => {
    const A = at(a), B = at(b);
    return A.key === B.key && [0.25, 0.5, 0.75].every((q) => {
      const m = at(a + (b - a) * q);
      return m.key === A.key && A.nums.every((n, i) => Math.abs(n + (B.nums[i] - n) * q - m.nums[i]) * A.nums.reach[i] <= TOL);
    });
  };
  const keys = new Set([0, 1]);
  const time = (v) => (back ? 1 - unease(1 - v) : unease(v));
  const split = (a, b, depth) => {
    if (b - a < 4e-6 || time(b) - time(a) < SHORTEST || (depth >= MIN_DEPTH && fits(a, b))) return;
    const m = +((a + b) / 2).toFixed(6);
    keys.add(m);
    split(a, m, depth + 1);
    split(m, b, depth + 1);
  };
  split(0, 1, 0);
  let list = [...keys].sort((x, y) => x - y).map(at);
  // A key straight between its neighbours adds nothing.
  for (let i = 1; i < list.length - 1;) {
    const [a, k, b] = [list[i - 1], list[i], list[i + 1]], q = (k.v - a.v) / (b.v - a.v);
    if (a.key === k.key && b.key === k.key && k.nums.every((n, j) => Math.abs(a.nums[j] + (b.nums[j] - a.nums[j]) * q - n) < 5e-4)) list.splice(i, 1); else i++;
  }
  return list;
}

/**
 * A layered icon's data: { tone, tap, d: drawings, t: tracks }. A number that moves is written $i
 * in its drawing. A track is [active, back, keys], a key [progress, drawing, value of $0, $1 …].
 */
function layeredData(def) {
  const tracks = [], all = formsOf(def);
  for (const active of states(def)) {
    const go = track(def, active, false, all), back = track(def, active, true, all);
    tracks.push({ active, back: false, keys: go });
    const same = go.length === back.length && go.every((k, i) => k.v === back[i].v && k.key === back[i].key && k.nums.every((n, j) => n === back[i].nums[j]));
    if (!same) tracks.push({ active, back: true, keys: back });
  }
  const drawings = new Map();
  for (const t of tracks) for (const k of t.keys) {
    if (!drawings.has(k.key)) drawings.set(k.key, { index: drawings.size, frames: [] });
    drawings.get(k.key).frames.push(k.nums);
  }
  const d = [];
  for (const [key, one] of drawings) {
    // Numbers that never move go into the text; ones that always move together share a slot.
    const slots = [], bySeries = new Map();
    const text = key.replace(/~(\d+);/g, (_, i) => {
      const n = +i, series = one.frames.map((f) => f3(f[n]));
      if (series.every((v) => v === series[0])) return String(series[0]);
      const id = series.join(',');
      if (!bySeries.has(id)) { bySeries.set(id, slots.length); slots.push(n); }
      return `$${bySeries.get(id)}`;
    });
    one.slots = slots;
    d.push(JSON.parse(text));
  }
  return {
    ...(def.tone ? { tone: def.tone } : {}), ...(def.tap ? { tap: true } : {}), d,
    t: tracks.map((t) => [t.active ? 1 : 0, t.back ? 1 : 0, t.keys.map((k) => {
      const one = drawings.get(k.key);
      return [k.v, one.index, ...one.slots.map((i) => f3(k.nums[i]))];
    })])
  };
}

// ---------- Sharing the work out ----------
/** Every named icon's data, by name (see layeredData). */
export async function layeredDrawings(names) {
  const count = Math.max(1, Math.min(os.availableParallelism() - 1, 8, names.length));
  const parts = await Promise.all(Array.from({ length: count }, (_, w) => new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: { flutterLayered: names.filter((_, i) => i % count === w) } });
    worker.once('message', resolve);
    worker.once('error', reject);
  })));
  return new Map(parts.flat());
}

if (!isMainThread && workerData?.flutterLayered) {
  const { icons } = await loadIcons({ strict: false }), byName = new Map(icons.map((ic) => [ic.name, ic]));
  parentPort.postMessage(workerData.flutterLayered.map((name) => [name, layeredData(byName.get(name))]));
}
