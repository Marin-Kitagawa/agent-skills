// The layered icons for the Rust package, as SVG with slots and the keyframes that fill them.
//
// tools/flutter-layered.mjs gives each icon as drawings and keyframes. Here each drawing becomes
// the inside of an SVG document, written the way packages/core/src/render.js writes it, with
//   $i       the value of number i
//   {token}  a colour (see src/layered/paint.rs)
//   {#}      the prefix of the icon's ids
//   {name}   what icons have in common (see src/layered/markup.rs): the filters {sh} and {hi},
//            the attributes of a {mask}, and the {ground} it lets through
import { layeredDrawings } from '../../tools/flutter-layered.mjs';

const f3 = (n) => +n.toFixed(3);
const fill = (text, values) => text.replace(/\$(\d+)/g, (_, i) => values[i]);

// ---------- Lengths ----------
const NUMBERS = /-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g;
const STEPS = 64;

/** The length of path data in absolute commands. */
export function pathLength(d) {
  // cx and cy are the last control point of a quadratic curve, which T mirrors.
  let length = 0, x = 0, y = 0, sx = 0, sy = 0, cx, cy;
  const to = (px, py) => { length += Math.hypot(px - x, py - y); x = px; y = py; };
  // Along a Bézier curve from the current point through the points of p.
  const curve = (p) => {
    const points = [[x, y], ...p];
    for (let k = 1; k <= STEPS; k++) {
      let at = points;
      while (at.length > 1) at = at.slice(1).map(([bx, by], i) => [at[i][0] + (bx - at[i][0]) * k / STEPS, at[i][1] + (by - at[i][1]) * k / STEPS]);
      to(...at[0]);
    }
  };
  for (const [, cmd, body] of d.matchAll(/([A-Za-z])([^A-Za-z]*)/g)) {
    const n = (body.match(NUMBERS) || []).map(Number);
    const pairs = (from, count) => Array.from({ length: count }, (_, i) => [n[from + 2 * i], n[from + 2 * i + 1]]);
    if (cmd === 'M') { [x, y] = n; [sx, sy] = n; for (let i = 2; i < n.length; i += 2) to(n[i], n[i + 1]); }
    else if (cmd === 'L') for (let i = 0; i < n.length; i += 2) to(n[i], n[i + 1]);
    else if (cmd === 'H') for (const v of n) to(v, y);
    else if (cmd === 'V') for (const v of n) to(x, v);
    else if (cmd === 'Q') for (let i = 0; i < n.length; i += 4) { [cx, cy] = n.slice(i, i + 2); curve(pairs(i, 2)); }
    else if (cmd === 'T') for (let i = 0; i < n.length; i += 2) { [cx, cy] = [2 * x - cx, 2 * y - cy]; curve([[cx, cy], ...pairs(i, 1)]); }
    else if (cmd === 'C') for (let i = 0; i < n.length; i += 6) curve(pairs(i, 3));
    else if (cmd === 'A') for (let i = 0; i < n.length; i += 7) {
      const [r, ry, , large, , ex, ey] = n.slice(i, i + 7), chord = Math.hypot(ex - x, ey - y);
      if (Math.abs(r - ry) > 1e-6) throw new Error('the length of an elliptical arc');
      const angle = 2 * Math.asin(Math.min(1, chord / (2 * r)));
      length += Math.max(r, chord / 2) * (large ? 2 * Math.PI - angle : angle);
      x = ex; y = ey;
    }
    else if (cmd === 'Z') to(sx, sy);
    else throw new Error(`the length of a path with ${cmd}`);
    if (cmd !== 'Q' && cmd !== 'T') [cx, cy] = [x, y];
  }
  return length;
}

function shapeLength(n) {
  if (n.d) return pathLength(n.d);
  if (n.c) return 2 * Math.PI * n.c.split(' ')[2];
  throw new Error('the length of a shape that is neither a path nor a circle');
}

/**
 * Writes dashes that count the path as `pl` long in its own units, since not every renderer
 * reads pathLength. The length of a path that changes shape is taken at each keyframe.
 */
function measureDashes(drawing, frames) {
  const visit = (n) => {
    n.k?.forEach(visit);
    if (n.pl === undefined) return;
    const scales = frames.map((values) => shapeLength({ d: n.d && fill(n.d, values), c: n.c && fill(n.c, values) }) / n.pl);
    const scaled = (text) => text.split(' ').map((part) => {
      const series = frames.map((values, i) => f3(+fill(part, values) * scales[i]));
      if (series.every((v) => v === series[0])) return String(series[0]);
      const slot = frames[0].length;
      frames.forEach((values, i) => values.push(series[i]));
      return `$${slot}`;
    }).join(' ');
    n.da = scaled(n.da);
    if (n.do) n.do = scaled(n.do);
    delete n.pl;
  };
  drawing.k.forEach(visit);
}

// ---------- Drawing to SVG ----------
const attrs = (list) => list.map(([k, v]) => (v === undefined || v === false ? '' : ` ${k}="${v}"`)).join('');

function shape(s, more) {
  const [tag, names, values] = s.d !== undefined ? ['path', ['d'], [s.d]]
    : s.c !== undefined ? ['circle', ['cx', 'cy', 'r'], s.c.split(' ')]
      : s.e !== undefined ? ['ellipse', ['cx', 'cy', 'rx', 'ry'], s.e.split(' ')]
        : ['rect', ['x', 'y', 'width', 'height', 'rx'], s.r.split(' ')];
  return `<${tag}${attrs([...names.map((name, i) => [name, values[i]]), ...more])}/>`;
}

const colour = (token) => (token[0] === '#' ? token : `{${token}}`);

/** The inside of the SVG document that shows a drawing. */
function markup({ g: gradients, k: nodes }) {
  const defs = [], ids = new Map(), filters = new Set();
  // Definitions that read the same are written once.
  const define = (kind, body) => {
    const key = `${kind} ${body('')}`;
    if (!ids.has(key)) {
      ids.set(key, `{#}${kind}${ids.size}`);
      defs.push(body(` id="${ids.get(key)}"`));
    }
    return `url(#${ids.get(key)})`;
  };
  const stops = (list) => list.map(([offset, paint]) => `<stop offset="${offset}" stop-color="${paint}"/>`).join('');
  const paint = (token) => {
    if (token === undefined) return undefined;
    if (token[0] !== '@') return colour(token);
    const list = gradients[+token.slice(1)], pairs = list.flatMap((v, i) => (i % 2 ? [] : [[v, colour(list[i + 1])]]));
    return define('g', (id) => `<linearGradient${id} x1="0" y1="0" x2="0" y2="1">${stops(pairs)}</linearGradient>`);
  };
  const cut = (s) => shape(s, [['transform', s.t], ['fill', '#000'], ['fill-rule', s.eo && 'evenodd']]);
  const mask = (n) => {
    if (n.m) {
      const [from, to, ...rest] = n.m.split(' ');
      const pairs = rest.flatMap((v, i) => (i % 2 ? [] : [`<stop offset="${v}" stop-color="#fff" stop-opacity="${rest[i + 1]}"/>`])).join('');
      const fade = define('g', (id) => `<linearGradient${id} gradientUnits="userSpaceOnUse" x1="0" y1="${from}" x2="0" y2="${to}">${pairs}</linearGradient>`);
      return define('m', (id) => `<mask${id}{mask}><rect x="-40" y="-40" width="111" height="109" fill="${fade}"/></mask>`);
    }
    const cuts = n.ol ? cut({ ...n, t: undefined }) : n.x?.map(cut).join('');
    return cuts && define('m', (id) => `<mask${id}{mask}>{ground}${cuts}</mask>`);
  };
  const node = (n) => {
    if (n.sh) filters.add('sh');
    if (n.hi) filters.add('hi');
    const common = [
      ['transform', n.t], ['opacity', n.o],
      ['filter', n.sh ? 'url(#{#}sh)' : n.hi && 'url(#{#}hi)'],
      ['clip-path', n.cl && define('c', (id) => `<clipPath${id}>${n.cl.map((s) => shape(s, [['transform', s.t], ['clip-rule', s.eo && 'evenodd']])).join('')}</clipPath>`)],
      ['mask', mask(n)]
    ];
    if (n.k) return `<g${attrs(common)}>${n.k.map(node).join('')}</g>`;
    return shape(n, [
      ...common,
      ['fill', paint(n.f)], ['fill-opacity', n.fo], ['fill-rule', n.f && n.eo && 'evenodd'],
      ['stroke', paint(n.s)], ['stroke-width', n.s && n.w !== '1' && n.w], ['stroke-opacity', n.so],
      ['stroke-linecap', n.cp && 'round'], ['stroke-linejoin', n.j && 'round'],
      ['stroke-dasharray', n.da], ['stroke-dashoffset', n.do]
    ]);
  };
  const body = nodes.map(node).join('');
  return `<defs>${defs.join('')}${[...filters].map((name) => `{${name}}`).join('')}</defs>${body}`;
}

// ---------- Numbers by their place ----------
/** Every number of a drawing as it is written, by its place: the way to it and the text round it. */
function numbersByPlace(drawing) {
  const out = new Map();
  const walk = (v, way) => {
    if (typeof v === 'string') {
      const token = /\$\d+|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g, around = v.replace(token, '#');
      [...v.matchAll(token)].forEach((m, i) => out.set(`${way} ${around} ${i}`, m[0]));
    } else if (v && typeof v === 'object') for (const [key, one] of Object.entries(v)) walk(one, `${way}/${key}`);
  };
  walk(drawing, '');
  return out;
}

/**
 * What a motion needs to pass between drawings with different shapes: the place of each slot in
 * its drawing (of), and in every drawing the slot, as [i], or the value at each of those places, or
 * null (at).
 */
function places(drawings) {
  const all = drawings.map(numbersByPlace), index = new Map();
  const of = all.map((numbers) => {
    const slots = [];
    for (const [place, n] of numbers) if (n[0] === '$') {
      if (!index.has(place)) index.set(place, index.size);
      slots[+n.slice(1)] = index.get(place);
    }
    return slots;
  });
  return all.map((numbers, i) => ({ of: of[i], at: [...index.keys()].map((place) => { const n = numbers.get(place); return n === undefined ? null : n[0] === '$' ? [+n.slice(1)] : +n; }) }));
}

/**
 * The numbers of a drawing in the order tools/flutter-reference.mjs records the web's, for the
 * tests: [value or null, slot, how far it can move a shape].
 */
function numbersInOrder(drawing) {
  const out = [], token = /[A-Za-z(]|\$\d+|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g;
  const add = (text, isPath) => {
    let command = '', argument = 0, scale = false;
    for (const { 0: one, index } of text.matchAll(token)) {
      if (one === '(') scale = text.slice(0, index).endsWith('scale');
      else if (/[A-Za-z]/.test(one[0])) { command = one.toUpperCase(); argument = 0; }
      // The flags of an arc are not recorded.
      else if (isPath && command === 'A' && (argument % 7 === 3 || argument % 7 === 4)) argument++;
      else { argument++; out.push(one[0] === '$' ? [null, +one.slice(1), scale ? 12 : 1] : [+one, 0, scale ? 12 : 1]); }
    }
  };
  const walk = (node) => {
    for (const [key, v] of Object.entries(node)) {
      if (Array.isArray(v)) v.forEach(walk);
      else if (['t', 'o', 'd', 'c', 'e', 'r', 'w', 'da', 'do', 'fo', 'so', 'm'].includes(key)) add(String(v), key === 'd');
    }
  };
  drawing.g.forEach((stops) => stops.forEach((v, i) => { if (i % 2 === 0) add(v); }));
  drawing.k.forEach(walk);
  return out;
}

/**
 * One icon as the package reads it: { tone, tap, d: drawings, t: tracks }. A drawing is { s: svg }
 * and, in an icon with several, its places. A track is [active, back, keys], a key [progress,
 * drawing, value of $0, $1 …].
 */
function scene({ tone, tap, d: drawings, t: tracks }) {
  const frames = drawings.map(() => []);
  const keyed = tracks.map(([active, back, keys]) => [active, back, keys.map(([v, i, ...values]) => { frames[i].push(values); return { v, i, values }; })]);
  const numbers = drawings.map(numbersInOrder);
  drawings.forEach((drawing, i) => measureDashes(drawing, frames[i]));
  const where = drawings.length > 1 && places(drawings);
  const icon = {
    tone, tap,
    d: drawings.map((drawing, i) => ({ s: markup(drawing), ...(where ? where[i] : {}) })),
    t: keyed.map(([active, back, keys]) => [active, back, keys.map(({ v, i, values }) => [v, i, ...values])])
  };
  return { icon, numbers };
}

/** Every named layered icon, by name: { icon: as the package reads it, numbers: of each drawing, for the tests }. */
export async function layeredScenes(names) {
  return new Map([...await layeredDrawings(names)].map(([name, data]) => {
    try { return [name, scene(data)]; } catch (error) { throw new Error(`${name}: packages/rust/layered.mjs cannot write ${error.message}`); }
  }));
}
