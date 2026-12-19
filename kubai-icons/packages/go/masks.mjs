// Masks to clip paths, for toolkits that draw SVG clip paths but not masks (NSGo).
//
// The library cuts with masks of one form: a white rectangle over the whole region, with black shapes on it where the content is cut away. That is the outer half of an outline's stroke (render.js) and the gap round a corner badge (compose.js). Such a mask shows the region less the shapes, which clip paths can show:
//
// - A shape under the even-odd rule: one clip path of the rectangle and the shape, under the even-odd rule.
// - A shape under the non-zero rule whose subpaths all run the same way round, such as a circle, most outlines or a cloud of overlapping circles, is the union of its subpaths, so the region less it is the region less each subpath. That is a clip path for each subpath: the subpath and the rectangle running the other way round, under the non-zero rule. The content is clipped by each in turn, in nested groups.
// - Any other shape under the non-zero rule, such as a ring with spokes across its hole, covers the points its subpaths wind round a non-zero number of times: the region less the shape is where they wind round neither 1 nor 2 nor any other count they reach. Where they do not wind round k times is a clip path of the shape and k copies of the rectangle running the other way round; these clip in turn. (The first way is used where it can be, since the edges of clip paths of this way, inside the shape, can let a trace of the content through where they meet.)
//
// Clip paths of one path each suit a toolkit that unites the shapes of a clip path under the non-zero rule, as NSGo does.
//
// A mask of one rectangle filled with a straight gradient from white to black, which fades a shape out, becomes a clip path of the part of the rectangle where the gradient is lighter than mid grey. Other masks, such as a stroke that cuts a gap, have no clip path; they are dropped and the content is drawn whole.

const n = (v) => +(+v).toFixed(3);
const box = (x, y, w, h) => `M${n(x)} ${n(y)}H${n(x + w)}V${n(y + h)}H${n(x)}Z`;
// box drawn the other way round: clockwise on screen, where y grows down, box is, and its area() positive.
const xob = (x, y, w, h) => `M${n(x)} ${n(y)}V${n(y + h)}H${n(x + w)}V${n(y)}Z`;
const WHITE = /^(#fff|#ffffff|white)$/i;
const BLACK = /^(#000|#000000|black)$/i;

// ---------- Path data ----------
const ARGS = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };

// The subpaths of path data, each a list of absolute commands [letter, ...numbers] in M, L, C, Q, A and Z, which keep every number a linear function of the ones written, so that subpaths of moving paths still interpolate.
export function subpaths(d) {
  const toks = d.match(/[A-Za-z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) || [];
  const out = [];
  let cur = null, x = 0, y = 0, sx = 0, sy = 0, cmd = '', lastCtrl = null, lastKind = '';
  let i = 0;
  while (i < toks.length) {
    if (/[A-Za-z]/.test(toks[i])) cmd = toks[i++];
    const up = cmd.toUpperCase(), rel = cmd !== up;
    if (up === 'Z') {
      cur.push(['Z']);
      x = sx; y = sy; lastKind = 'Z';
      cmd = '';
      continue;
    }
    if (!ARGS[up] && up !== 'Z') throw new Error(`path command ${cmd} in ${d}`);
    const a = toks.slice(i, i + ARGS[up]).map(Number);
    i += ARGS[up];
    const X = (v) => (rel ? x + v : v), Y = (v) => (rel ? y + v : v);
    switch (up) {
      case 'M':
        cur = [['M', X(a[0]), Y(a[1])]];
        out.push(cur);
        x = sx = X(a[0]); y = sy = Y(a[1]);
        cmd = rel ? 'l' : 'L';
        lastKind = 'M';
        continue;
      case 'L': cur.push(['L', X(a[0]), Y(a[1])]); [x, y] = [X(a[0]), Y(a[1])]; lastKind = 'L'; break;
      case 'H': cur.push(['L', rel ? x + a[0] : a[0], y]); x = rel ? x + a[0] : a[0]; lastKind = 'L'; break;
      case 'V': cur.push(['L', x, rel ? y + a[0] : a[0]]); y = rel ? y + a[0] : a[0]; lastKind = 'L'; break;
      case 'C': {
        const c = [X(a[0]), Y(a[1]), X(a[2]), Y(a[3]), X(a[4]), Y(a[5])];
        cur.push(['C', ...c]); lastCtrl = [c[2], c[3]]; [x, y] = [c[4], c[5]]; lastKind = 'C';
        continue;
      }
      case 'S': {
        const r = lastKind === 'C' ? [2 * x - lastCtrl[0], 2 * y - lastCtrl[1]] : [x, y];
        const c = [r[0], r[1], X(a[0]), Y(a[1]), X(a[2]), Y(a[3])];
        cur.push(['C', ...c]); lastCtrl = [c[2], c[3]]; [x, y] = [c[4], c[5]]; lastKind = 'C';
        continue;
      }
      case 'Q': {
        const c = [X(a[0]), Y(a[1]), X(a[2]), Y(a[3])];
        cur.push(['Q', ...c]); lastCtrl = [c[0], c[1]]; [x, y] = [c[2], c[3]]; lastKind = 'Q';
        continue;
      }
      case 'T': {
        const r = lastKind === 'Q' ? [2 * x - lastCtrl[0], 2 * y - lastCtrl[1]] : [x, y];
        const c = [r[0], r[1], X(a[0]), Y(a[1])];
        cur.push(['Q', ...c]); lastCtrl = r; [x, y] = [c[2], c[3]]; lastKind = 'Q';
        continue;
      }
      case 'A': {
        cur.push(['A', a[0], a[1], a[2], a[3], a[4], X(a[5]), Y(a[6])]);
        [x, y] = [X(a[5]), Y(a[6])]; lastKind = 'A';
        break;
      }
    }
  }
  return out;
}

export const write = (sp) => sp.map(([c, ...v]) => c + v.map((x, i) => (c === 'A' && (i === 3 || i === 4) ? String(x) : String(n(x)))).join(' ')).join('');

// The signed area of a subpath, from points along it: positive when it runs clockwise on screen.
export function area(sp) {
  const pts = [];
  let x = 0, y = 0;
  for (const [c, ...v] of sp) {
    if (c === 'M') { [x, y] = v; pts.push([x, y]); continue; }
    if (c === 'Z') continue;
    if (c === 'L') { [x, y] = v; pts.push([x, y]); continue; }
    if (c === 'C' || c === 'Q') {
      const p = c === 'C' ? [[x, y], [v[0], v[1]], [v[2], v[3]], [v[4], v[5]]] : [[x, y], [v[0], v[1]], [v[2], v[3]]];
      for (let t = 1; t <= 8; t++) pts.push(bezier(p, t / 8));
      [x, y] = p[p.length - 1];
      continue;
    }
    if (c === 'A') {
      for (const q of arcPoints(x, y, ...v)) pts.push(q);
      [x, y] = [v[5], v[6]];
    }
  }
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
    s += ax * by - bx * ay;
  }
  return s / 2;
}

export function bezier(p, t) {
  let q = p;
  while (q.length > 1) q = q.slice(1).map((b, i) => [q[i][0] + (b[0] - q[i][0]) * t, q[i][1] + (b[1] - q[i][1]) * t]);
  return q[0];
}

// Points along an SVG arc, by its centre parameterization (SVG 1.1, appendix F.6.5).
export function arcPoints(x1, y1, rx, ry, phi, large, sweep, x2, y2, steps = 8) {
  if (!rx || !ry) return [[x2, y2]];
  rx = Math.abs(rx); ry = Math.abs(ry);
  const f = (phi * Math.PI) / 180, cos = Math.cos(f), sin = Math.sin(f);
  const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2;
  const x1p = cos * dx + sin * dy, y1p = -sin * dx + cos * dy;
  const l = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
  if (l > 1) { rx *= Math.sqrt(l); ry *= Math.sqrt(l); }
  const num = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p;
  let k = Math.sqrt(Math.max(0, num / (rx * rx * y1p * y1p + ry * ry * x1p * x1p)));
  if (large === sweep) k = -k;
  const cxp = (k * rx * y1p) / ry, cyp = (-k * ry * x1p) / rx;
  const cx = cos * cxp - sin * cyp + (x1 + x2) / 2, cy = sin * cxp + cos * cyp + (y1 + y2) / 2;
  const ang = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  const t1 = ang(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry);
  let dt = ang((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry);
  if (!sweep && dt > 0) dt -= 2 * Math.PI;
  if (sweep && dt < 0) dt += 2 * Math.PI;
  const pts = [];
  for (let i = 1; i <= steps; i++) {
    const t = t1 + (dt * i) / steps;
    pts.push([cos * rx * Math.cos(t) - sin * ry * Math.sin(t) + cx, sin * rx * Math.cos(t) + cos * ry * Math.sin(t) + cy]);
  }
  return pts;
}

// ---------- Masks ----------

// What a black mask shape cuts away: { evenodd: d } for a shape under the even-odd rule; for one under the non-zero rule, { d, subs, pos, neg }: its path data, its subpaths', and how many of its subpaths run round as the rectangle box() draws does and the other way, which bound the times they wind round a point. null when the shape cannot be cut by a clip path.
function cuts(el) {
  const stroke = el.getAttribute('stroke');
  if (!BLACK.test(el.getAttribute('fill') || '') || (stroke && stroke !== 'none') || el.getAttribute('transform')) return null;
  const a = (k) => n(el.getAttribute(k) || 0);
  let d;
  switch (el.tag) {
    case 'circle': {
      const cx = a('cx'), cy = a('cy'), r = a('r');
      d = `M${n(cx - r)} ${cy}A${r} ${r} 0 1 0 ${n(cx + r)} ${cy}A${r} ${r} 0 1 0 ${n(cx - r)} ${cy}Z`;
      break;
    }
    case 'rect':
      if (el.getAttribute('rx') || el.getAttribute('ry')) return null;
      d = box(a('x'), a('y'), a('width'), a('height'));
      break;
    case 'path':
      d = el.getAttribute('d') || '';
      if (el.getAttribute('fill-rule') === 'evenodd') return { evenodd: d };
      break;
    default:
      return null;
  }
  const sps = subpaths(d);
  const signs = sps.map((sp) => Math.sign(area(sp)));
  return { d, subs: sps.map((sp, i) => ({ d: write(sp), sign: signs[i] })), pos: signs.filter((v) => v > 0).length, neg: signs.filter((v) => v < 0).length };
}

// The clip paths, { d, evenodd } each, whose intersection shows what the mask shows, or null when there are none.
function clipsOf(mask, byId) {
  const kids = mask.children.filter((c) => typeof c !== 'string');
  const [cover, ...rest] = kids;
  if (!cover || cover.tag !== 'rect') return null;
  const a = (k) => n(cover.getAttribute(k) || 0);
  const [x, y, w, h] = [a('x'), a('y'), a('width'), a('height')];
  const fill = cover.getAttribute('fill') || '';
  if (WHITE.test(fill)) {
    if (!rest.length) return null;
    const out = [];
    for (const c of rest) {
      const cut = cuts(c);
      if (!cut) return null;
      if (cut.evenodd !== undefined) { out.push({ d: box(x, y, w, h) + cut.evenodd, evenodd: true }); continue; }
      if (!cut.pos || !cut.neg) {
        for (const sp of cut.subs) out.push({ d: (sp.sign < 0 ? box : xob)(x, y, w, h) + sp.d, evenodd: false });
        continue;
      }
      for (let k = 1; k <= cut.pos; k++) out.push({ d: xob(x, y, w, h).repeat(k) + cut.d, evenodd: false });
      for (let k = 1; k <= cut.neg; k++) out.push({ d: box(x, y, w, h).repeat(k) + cut.d, evenodd: false });
    }
    // Shapes with nothing in them cut nothing.
    if (!out.length) out.push({ d: box(x, y, w, h), evenodd: false });
    return out;
  }
  const g = /^url\(#(.+)\)$/.exec(fill);
  const grad = g && byId.get(g[1]);
  if (!grad || rest.length || grad.tag !== 'linearGradient' || grad.getAttribute('gradientUnits') !== 'userSpaceOnUse') return null;
  return fade(grad, x, y, w, h);
}

// The part of the box where a straight white-to-black gradient is lighter than mid grey.
function fade(grad, x, y, w, h) {
  const g = (k, d) => +(grad.getAttribute(k) ?? d);
  const [x1, y1, x2, y2] = [g('x1', 0), g('y1', 0), g('x2', 1), g('y2', 0)];
  const stops = grad.children.filter((c) => typeof c !== 'string' && c.tag === 'stop').map((s) => {
    const c = s.getAttribute('stop-color') || '';
    if (!WHITE.test(c) && !BLACK.test(c)) return null;
    return [+(s.getAttribute('offset') || 0), WHITE.test(c) ? 1 : 0];
  });
  if (stops.some((s) => !s) || (x1 !== x2 && y1 !== y2)) return null;
  let at = null;
  for (let i = 1; i < stops.length; i++) {
    const [o0, l0] = stops[i - 1], [o1, l1] = stops[i];
    if (l0 === 1 && l1 === 0) { at = o0 + (o1 - o0) / 2; break; }
  }
  if (at === null || stops.findIndex((s) => s[1] === 0) < stops.findLastIndex((s) => s[1] === 1)) return null;
  if (x1 === x2) {
    const cut = y1 + (y2 - y1) * at;
    return [{ d: y2 > y1 ? box(x, y, w, Math.max(0, cut - y)) : box(x, cut, w, Math.max(0, y + h - cut)), evenodd: false }];
  }
  const cut = x1 + (x2 - x1) * at;
  return [{ d: x2 > x1 ? box(x, y, Math.max(0, cut - x), h) : box(cut, y, Math.max(0, x + w - cut), h), evenodd: false }];
}

/**
 * Replaces every mask in the parsed tree with clip paths where it has them, and drops it otherwise. make(tag, attrs, children) builds an element as the tree's parser would.
 * Returns the ids of the masks dropped.
 */
export function masksToClips(tree, make) {
  const byId = new Map();
  const masks = new Map();
  const visit = (node, fn) => { for (const c of node.children) if (typeof c !== 'string') { fn(c, node); visit(c, fn); } };
  visit(tree, (el, parent) => {
    if (el.getAttribute('id')) byId.set(el.getAttribute('id'), el);
    if (el.tag === 'mask') masks.set(el.getAttribute('id'), { el, parent });
  });
  const clips = new Map();
  const dropped = [];
  for (const [id, { el, parent }] of masks) {
    const ds = clipsOf(el, byId);
    const i = parent.children.indexOf(el);
    if (!ds) {
      parent.children.splice(i, 1);
      dropped.push(id);
      continue;
    }
    const ids = ds.map((_, j) => (j ? `${id}-${j}` : id));
    parent.children.splice(i, 1, ...ds.map((c, j) => make('clipPath', { id: ids[j] }, [make('path', c.evenodd ? { d: c.d, 'clip-rule': 'evenodd' } : { d: c.d }, [])])));
    clips.set(id, ids);
  }
  const masked = [];
  visit(tree, (el, parent) => { if (/^url\(#.+\)$/.test(el.getAttribute('mask') || '')) masked.push({ el, parent }); });
  for (const { el, parent } of masked) {
    const id = /^url\(#(.+)\)$/.exec(el.getAttribute('mask'))[1];
    el.removeAttribute('mask');
    const ids = clips.get(id);
    if (!ids) continue;
    if (el.getAttribute('clip-path')) throw new Error(`an element clipped by ${el.getAttribute('clip-path')} is also masked by ${id}`);
    if (ids.length === 1) { el.setAttribute('clip-path', `url(#${id})`); continue; }
    // Clip paths are in the user space of the element they clip, its own transform included, so the nest of groups takes the element's transform and the element gives it up.
    const t = el.getAttribute('transform');
    el.removeAttribute('transform');
    let inner = el;
    for (let j = ids.length - 1; j >= 0; j--) inner = make('g', { 'clip-path': `url(#${ids[j]})`, ...(j === 0 && t ? { transform: t } : {}) }, [inner]);
    parent.children[parent.children.indexOf(el)] = inner;
  }
  return dropped;
}
