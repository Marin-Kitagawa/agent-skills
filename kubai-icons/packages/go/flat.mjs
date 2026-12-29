// Line and duotone use the web markup, with a slot on each moving group.
// The effect definitions stay as data, so interrupted motion starts at the
// current pose and no animation frames need to be shipped.
//
// A line icon is drawn from whichever of its geometries (one per stroke width
// it was drawn at) is nearest the stroke width asked for, as on the web. Its
// stroke widths follow the width asked for in a straight line, so each scene
// holds one geometry in one variant with its stroke widths as @sw{a;b}, the
// width a·s + b for stroke width s. Colours are @ink, @light, @fill and @badge.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { arcPoints, subpaths, write, area, bezier } from './masks.mjs';

// Match getBBox for badge pivots, including cubic extrema. Sample arcs finely
// enough for the thousandth-unit precision used by the web renderer.
function centre(d) {
  const tokens = d.match(/[A-Za-z]|-?[\d.]+/g);
  const xs = [],
    ys = [];
  let x = 0,
    y = 0,
    i = 0;
  const next = () => +tokens[i++];
  function cubic(a, b, c, end, values) {
    const A = -a + 3 * b - 3 * c + end,
      B = 2 * (a - 2 * b + c),
      C = b - a;
    const det = Math.sqrt(B * B - 4 * A * C);
    for (const t of A ? [(-B + det) / (2 * A), (-B - det) / (2 * A)] : [-C / B]) {
      if (t > 0 && t < 1) values.push(((A * t + 1.5 * B) * t + 3 * C) * t + a);
    }
  }
  while (i < tokens.length) {
    const cmd = tokens[i++];
    switch (cmd) {
      case 'C': {
        const a = next(),
          b = next(),
          c = next(),
          e = next();
        cubic(x, a, c, (x = next()), xs);
        cubic(y, b, e, (y = next()), ys);
        break;
      }
      case 'A': {
        const args = Array.from({ length: 7 }, next);
        for (const [px, py] of arcPoints(x, y, ...args, 1024)) {
          xs.push(px);
          ys.push(py);
        }
        [x, y] = args.slice(-2);
        break;
      }
      case 'M':
      case 'L':
        x = next();
        y = next();
        break;
      case 'H':
        x = next();
        break;
      case 'V':
        y = next();
        break;
      case 'Z':
        continue;
      default:
        throw Error('Unsupported badge path command ' + cmd);
    }
    xs.push(x);
    ys.push(y);
  }
  return [xs, ys].map((a) => +((Math.min(...a) + Math.max(...a)) / 2).toFixed(3));
}

// The length of path data, as getTotalLength() measures it, and its points
// along the way: curves and arcs are flattened, finely for lengths and to a
// small fraction of a unit for cut outlines.
function flatten(sp, fine) {
  const pts = [];
  let x = 0,
    y = 0;
  for (const [c, ...v] of sp) {
    if (c === 'M') {
      [x, y] = v;
      pts.push([x, y]);
    } else if (c === 'L') {
      [x, y] = v;
      pts.push([x, y]);
    } else if (c === 'Z') {
      if (pts.length && (pts[0][0] !== x || pts[0][1] !== y)) pts.push([...pts[0]]);
      [x, y] = pts[0] || [x, y];
    } else if (c === 'C' || c === 'Q') {
      const p = c === 'C' ? [[x, y], [v[0], v[1]], [v[2], v[3]], [v[4], v[5]]] : [[x, y], [v[0], v[1]], [v[2], v[3]]];
      let hull = 0;
      for (let i = 1; i < p.length; i++) hull += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
      const steps = fine ? 256 : Math.min(48, Math.max(4, Math.ceil(hull / 0.25)));
      for (let t = 1; t <= steps; t++) pts.push(bezier(p, t / steps));
      [x, y] = p[p.length - 1];
    } else if (c === 'A') {
      const r = Math.max(v[0], v[1]);
      const steps = fine ? 256 : Math.min(64, Math.max(8, Math.ceil(r * 6)));
      pts.push(...arcPoints(x, y, ...v, steps));
      [x, y] = [v[5], v[6]];
    }
  }
  const closed = sp.at(-1)?.[0] === 'Z';
  return { pts, closed };
}
function length(pts) {
  let s = 0;
  for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return s;
}
const r3 = (v) => +v.toFixed(3);
function shapeD(el) {
  const g = (k) => +(el.getAttribute(k) || 0);
  switch (el.tag) {
    case 'path':
      return el.getAttribute('d');
    case 'circle': {
      const [cx, cy, r] = [g('cx'), g('cy'), g('r')];
      return `M${cx - r} ${cy}A${r} ${r} 0 1 0 ${cx + r} ${cy}A${r} ${r} 0 1 0 ${cx - r} ${cy}Z`;
    }
    case 'rect': {
      const [x, y, w, h] = [g('x'), g('y'), g('width'), g('height')];
      const rx = Math.min(w / 2, +(el.getAttribute('rx') ?? el.getAttribute('ry') ?? 0)),
        ry = Math.min(h / 2, +(el.getAttribute('ry') ?? rx));
      if (!rx) return `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
      return `M${x + rx} ${y}H${x + w - rx}A${rx} ${ry} 0 0 1 ${x + w} ${y + ry}V${y + h - ry}A${rx} ${ry} 0 0 1 ${x + w - rx} ${y + h}H${x + rx}A${rx} ${ry} 0 0 1 ${x} ${y + h - ry}V${y + ry}A${rx} ${ry} 0 0 1 ${x + rx} ${y}Z`;
    }
  }
  throw Error('Unexpected shape in a mask: ' + el.tag);
}

// MyGo and NSGo ignore pathLength, so a drawn stroke's dashes are given in
// its own length. The web restarts the dashes at each subpath, each drawing
// the same share of the whole length; with split, a stroke-only path becomes
// one path for each subpath so that a renderer that does not does the same.
function measureDraws(tree, slotted, split) {
  function visit(el, keys) {
    if (typeof el === 'string') return [el];
    const layer = el.getAttribute('data-l');
    if (layer && slotted(layer)) keys = [layer, ...keys];
    el.children = el.children.flatMap((c) => visit(c, keys));
    if (el.tag !== 'path' || el.getAttribute('pathLength') !== '1') return [el];
    const sps = subpaths(el.getAttribute('d'));
    const total = sps.reduce((s, sp) => s + length(flatten(sp, true).pts), 0);
    const slot = (node) => node.setAttribute('pathLength', keys.length ? '@d:' + keys.join('|') + ';' + r3(total) : '');
    if (!split || sps.length < 2 || (el.getAttribute('fill') || 'none') !== 'none') {
      slot(el);
      return [el];
    }
    return sps.map((sp) => {
      const node = Object.assign(Object.create(Object.getPrototypeOf(el)), el, { attrs: new Map(el.attrs), children: [] });
      node.setAttribute('d', write(sp));
      slot(node);
      return node;
    });
  }
  tree.children = tree.children.flatMap((c) => visit(c, []));
}

// NSGo ignores SVG masks. Each mask here is a white cover with black shapes
// cut out of it; the masked content is drawn inside nested clip paths, one
// for each cut shape, which the runtime builds every frame from the cut's
// layers (their moves, their fade and how much of a drawn stroke is shown).
function clipCuts(tree, slotted, fades, cuts) {
  const masks = new Map();
  function collect(el) {
    if (typeof el === 'string') return;
    if (el.tag === 'mask') masks.set('url(#' + el.getAttribute('id') + ')', el);
    el.children.forEach(collect);
  }
  collect(tree);
  const tables = new Map();
  function table(mask) {
    const [cover, ...parts] = mask.children;
    if (cover?.tag !== 'rect' || cover.getAttribute('fill') !== '#fff') throw Error('Unexpected mask');
    const list = [];
    function walk(el, chain) {
      if (typeof el === 'string') return;
      const layer = el.getAttribute('data-l');
      chain = [...chain];
      if (layer && slotted(layer)) chain.push('k:' + layer);
      else {
        if (el.getAttribute('transform')) chain.push('t:' + el.getAttribute('transform'));
        if (el.getAttribute('opacity') != null) chain.push('a:' + el.getAttribute('opacity'));
      }
      if (el.tag === 'g') return el.children.forEach((c) => walk(c, chain));
      if (layer && slotted(layer) && el.getAttribute('transform')) throw Error('A moving shape with its own transform in a mask');
      const fill = el.getAttribute('fill'),
        stroke = el.getAttribute('stroke');
      const inks = [fill, stroke].filter((c) => c && c !== 'none');
      if (inks.some((c) => c !== '#000' && c !== '#fff') || new Set(inks).size > 1) throw Error('Unexpected mask ink ' + fill + ' ' + stroke);
      const ink = inks[0];
      if (!ink) return;
      let d = shapeD(el),
        bend = '';
      const m = /^@\[([^\]]+)\]/.exec(d);
      if (m) {
        bend = m[1];
        d = d.slice(m[0].length);
      }
      const item = { c: chain };
      if (ink === '#fff') {
        item.w = true;
        if (!list.some((i) => !i.w)) throw Error('A mask draws a part back in before cutting any');
      } else if (list.some((i) => i.w)) throw Error('A mask cuts after drawing a part back in');
      if (fill === ink) {
        const sps = subpaths(d);
        const signs = new Set(sps.map((sp) => Math.sign(area(sp))));
        const prefix = bend ? '@[' + bend + ']' : '';
        item.f = el.getAttribute('fill-rule') === 'evenodd' || signs.size > 1 ? [prefix + d] : sps.map((sp) => prefix + write(sp));
      }
      if (stroke === ink) {
        const sw = el.getAttribute('stroke-width') || '1', grows = /^@sw\{([^;}]+);([^}]+)\}$/.exec(sw);
        // Half the stroke width, or for a width that follows the icon's, its a and b halved.
        if (grows) item.hw = [r6(grows[1] / 2), r6(grows[2] / 2)];
        else item.h = r3(+sw / 2);
        item.r = el.getAttribute('stroke-linecap') === 'round';
        item.s = [];
        item.z = [];
        for (const sp of subpaths(d)) {
          const { pts, closed } = flatten(sp, false);
          item.s.push(pts.flat().map(r3));
          item.z.push(closed);
        }
        const pl = el.getAttribute('pathLength');
        if (pl && pl.startsWith('@d:')) item.l = +pl.split(';')[1];
        if (bend) item.b = bend;
      }
      list.push(item);
    }
    parts.forEach((p) => walk(p, []));
    return list;
  }
  function expand(el) {
    if (typeof el === 'string') return [el];
    if (el.tag === 'mask') return [];
    el.children = el.children.flatMap(expand);
    const ref = el.getAttribute?.('mask');
    if (!ref) return [el];
    el.removeAttribute('mask');
    if (!tables.has(ref)) {
      tables.set(ref, cuts.length);
      cuts.push(table(masks.get(ref)));
    }
    const n = tables.get(ref);
    // A clip path is in the user space of the element it clips, its own
    // transform included: the clips go inside the element.
    // Parts drawn back in show a second copy of the content, clipped to them;
    // cuts that can fade, a third, faint where they are.
    const again = cuts[n].some((c) => c.w);
    const faint = cuts[n].some((c) => !c.w && c.c.some((k) => (k.startsWith('k:') && fades(k.slice(2))) || (k.startsWith('a:') && +k.slice(2) < 1)));
    const wrap = (inner) => [
      '@M{' + n + '}', ...inner, '@E{' + n + '}',
      ...(again ? ['@W{' + n + '}', ...inner, '@E{' + n + '}'] : []),
      // As many as fadeCopies in cut.go.
      ...(faint ? [0, 1, 2].flatMap(() => ['@P{' + n + '}', ...inner, '@E{' + n + '}']) : [])
    ];
    if (el.tag === 'g') {
      el.children = wrap(el.children);
      return [el];
    }
    if (el.getAttribute('data-l')) throw Error('A masked moving shape');
    return wrap([el]);
  }
  tree.children = tree.children.flatMap(expand);
}

const NUM = /-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g;
const r6 = (v) => +v.toFixed(6);
const SW = /@sw\{([^;}]+);([^}]+)\}/g;
// The markup at stroke width s, with the web's rounding.
const atWidth = (markup, s) => markup.replace(SW, (_, a, b) => String(+(a * s + +b).toFixed(3)));

// The line markup of geometry g in a variant, its stroke widths as @sw{a;b}.
// Every number that changes with the stroke width is a stroke width, and
// changes in a straight line. The web rounds each width to a thousandth, so
// a is read over a long span and b is the middle of the values that round
// as the web does at every width it is drawn at; checked at each of them.
const WIDTHS = Array.from({ length: 56 }, (_, i) => 0.25 + i * 0.05);
function widthMarkup(def, g, variant, colors, lineMarkup) {
  const one = { ...def, w: { [g]: def.w[g] } };
  const at = (s) => lineMarkup(one, { s, variant, colors });
  const lo = at(1), hi = at(10001), text = lo.split(NUM);
  const a = lo.match(NUM) || [], b = hi.match(NUM) || [];
  if (text.join('\0') !== hi.split(NUM).join('\0')) throw Error(def.name + ': the line markup changes shape with the stroke width');
  const near = Object.keys(def.w).map(Number);
  const own = WIDTHS.filter((s) => near.reduce((x, y) => (Math.abs(y - s) < Math.abs(x - s) ? y : x)) === g);
  const seen = own.map((s) => at(s).match(NUM));
  let out = text[0];
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) {
      if (!/stroke-width="$/.test(text[i])) throw Error(def.name + ': a number other than a stroke width changes with it');
      const k = (b[i] - a[i]) / 10000;
      let min = -Infinity, max = Infinity;
      own.forEach((s, j) => {
        min = Math.max(min, seen[j][i] - 0.0005 - k * s);
        max = Math.min(max, +seen[j][i] + 0.0005 - k * s);
      });
      if (!(min <= max)) throw Error(def.name + ': the stroke widths do not follow the width in a straight line');
      out += '@sw{' + r6(k) + ';' + +((min + max) / 2).toFixed(6) + '}';
    } else out += a[i];
    out += text[i + 1];
  }
  for (const s of [...own, g]) if (atWidth(out, s) !== at(s)) throw Error(def.name + ': the stroke widths at ' + s + ' differ from the web');
  return out;
}

// The scenes of one icon definition, as each runtime reads them: one for each
// look of a line icon, or a two-tone icon's only one.
export function flatScenes(def, style, { split, clipMasks, lineMarkup, LINE_VARIANTS, duoMarkup, parse, serialize }) {
  const line = style === 'line';
  // Line scenes in the web's order of geometries, which picks the first of two as near.
  const looks = line ? Object.keys(def.w).flatMap((g) => LINE_VARIANTS.map((variant) => ({ g: +g, variant }))) : [{ variant: 'duotone' }];
  const variants = looks.map(({ g, variant }) => {
    const markup = line
      ? widthMarkup(def, g, variant, { dark: '@ink', light: '@light', fill: '@fill', badge: '@badge' }, lineMarkup)
      : duoMarkup(def)
          .replace(/(fill|stroke)="#000" style="\1:var\(--kd-b,[^"]+"/g, '$1="@light"')
          .replaceAll('var(--ki-b, currentColor)', '@badge')
          .replaceAll('currentColor', '@ink');
    const tree = parse(markup);
    const fx = [].concat(def.fx || []).map((p) => (variant === 'fill' ? { ...p, ...p.fill } : { ...p }));
    for (const p of fx) {
      delete p.fill;
      if (p.oBadge) {
        const tag = 'data-l="' + [p.on].flat(2)[0] + '"';
        const shape = markup.split(tag).at(-1).split('</g>')[0];
        p.o = centre(shape.match(/ d="([^"]+)"/)[1]);
      }
    }
    const ghost = [...markup.matchAll(/<g data-l="([^"]+)" opacity="0"/g)].map((m) => m[1]);
    const slotted = (key) => line || Boolean(def.moves?.[key]);
    measureDraws(tree, slotted, split);
    // Carry the nearest bending layer down to each path. Scale the
    // path coordinates rather than scaling the stroke with the group.
    const bend = new Set(
      fx
        .filter((p) => p.gx != null || p.gy != null || ['turn', 'leaf'].includes(p.t))
        .flatMap((p) => [p.on || 'all'].flat(2))
    );
    function mark(el, key) {
      if (typeof el === 'string') return;
      const layer = el.getAttribute('data-l');
      if (bend.has(layer)) key = layer;
      if (key && el.tag === 'path') el.setAttribute('d', '@[' + key + ']' + el.getAttribute('d'));
      for (const child of el.children) mark(child, key);
    }
    if (bend.size) for (const el of tree.children) mark(el);
    const cuts = [];
    // The layers an effect can fade: their cuts are grey at times.
    const fading = new Set(ghost);
    if (line) {
      for (const p of fx)
        if ('a' in p || ['variable', 'turn', 'leaf', 'scan'].includes(p.t) || (p.t === 'draw' && variant === 'fill'))
          for (const k of [p.on || 'all'].flat(2)) fading.add(k);
    } else for (const [k, p] of Object.entries(def.moves || {})) if ('a' in p) fading.add(k);
    if (clipMasks) clipCuts(tree, slotted, (k) => fading.has(k), cuts);
    const svg = tree.children
      .map(serialize)
      .join('')
      .replaceAll('__K__', 'ki-' + def.name)
      .replace(/ pathLength="(@d:)?([^"]*)"/g, (_, slot, v) => (slot ? '@d{' + v + '}' : ''))
      .replace(/<g data-l="([^"]+)"([^>]*)>/g, (tag, key, attrs) => {
        if (!line && !def.moves?.[key]) return tag;
        return (
          '<g data-l="' +
          key +
          '"' +
          attrs.replace(/ (?:transform|opacity|stroke-dasharray|stroke-opacity)="[^"]*"/g, '') +
          '@{' +
          key +
          '}>'
        );
      });
    const scene = line ? { svg, fx, ghost, v: variant, g } : { svg, moves: def.moves, ms: def.ms };
    if (cuts.length) scene.cuts = cuts;
    return scene;
  });
  // The badge's semantic colour, which SemanticBadge picks, rides on the first scene.
  if (def.tone) variants[0].tone = def.tone;
  return variants;
}

export function flatFiles(
  { dir, module, clipMasks },
  { upstream, lineMarkup, LINE_VARIANTS, duoMarkup, parse, serialize, goName, goBlob, header, shared }
) {
  const files = new Map();

  let registry =
    header +
    '\npackage flat_test\n\nimport (\n' +
    ['duotone', 'internal/flat', 'line'].map((pkg) => '\t"' + module + '/' + pkg + '"').join('\n') +
    '\n)\n';
  files.set(
    path.join(dir, 'internal/flat/reference_gen_test.go'),
    header + '\n' + fs.readFileSync(path.join(shared, '../reference_test.go.in'), 'utf8').replaceAll('MODULE', module).replace('CLIPS', String(Boolean(clipMasks)))
  );
  for (const f of fs.readdirSync(shared).filter((f) => f.endsWith('.go'))) {
    files.set(path.join(dir, 'internal/flat', f), header + '\n' + fs.readFileSync(path.join(shared, f), 'utf8'));
  }
  for (const style of ['line', 'duotone']) {
    const root = path.join(upstream, 'icons-' + style);
    const chunks = [],
      names = new Map();
    const head = header + '\npackage ' + style + '\n\n';
    for (const file of fs
      .readdirSync(root)
      .filter((f) => f.endsWith('.json'))
      .sort()) {
      const def = JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
      const name = goName(def.name);
      if (names.has(name)) throw Error('Duplicate Go name ' + name);
      names.set(name, def.name);
      const variants = flatScenes(def, style, { split: true, clipMasks, lineMarkup, LINE_VARIANTS, duoMarkup, parse, serialize });
      const blob = zlib.deflateRawSync(Buffer.from(JSON.stringify(variants)), { level: 9 });
      chunks.push(`// ${name} returns the ${def.name} icon.
func ${name}() *Icon {
	return flat.Load(&icon${name}, "${def.name}", ${goBlob(blob)})
}

var icon${name} Icon
`);
    }
    files.set(
      path.join(dir, style, 'icons_gen.go'),
      head +
        'import "' +
        module +
        '/internal/flat"\n\n// Count is the number of icons in this style.\nconst Count = ' +
        names.size +
        '\n\n' +
        chunks.join('\n')
    );
    registry +=
      '\nvar ' +
      style +
      'Icons = []func() *flat.Icon{\n' +
      [...names.keys()].map((n) => '\t' + style + '.' + n + ',').join('\n') +
      '\n}\n';
    files.set(
      path.join(dir, style, 'catalog_gen_test.go'),
      head + 'var catalog = []func() *Icon{\n' + [...names.keys()].map((n) => '\t' + n + ',').join('\n') + '\n}\n'
    );
  }
  files.set(path.join(dir, 'internal/flat/catalog_gen_test.go'), registry);
  return files;
}
