// The inner highlight without filters, for toolkits that draw masks or clip paths but not SVG filters (MyGo and NSGo).
//
// The library lights the top edge of a body with a filter (render.js, the hi- filter): the body's silhouette less the same silhouette moved down 0.7 and blurred, in half-white, blended over the body. Here each shape of a highlighted group is followed by a copy of itself in white, masked to the part of the shape that the shape moved down leaves uncovered: a band along its top edge, with a hard edge where the library's fades. BANDS can hold several bands of different widths to soften that edge. The masks are of the form the library cuts with (a white rectangle with black shapes on it), so masks.mjs turns them into clip paths for NSGo.

import { subpaths, write } from './masks.mjs';

// The bands: how far down the shape is moved, and the opacity of the white over what it leaves. A narrower, brighter band than the filter's comes closest to it pixel for pixel, a softer pair of bands no closer.
export const BANDS = [[0.5, 0.4]];

// The mask region, as the library's own masks have it.
const REGION = { x: -40, y: -40, width: 111, height: 109 };

const n = (v) => +(+v).toFixed(3);

// Path data moved down by dy: every y of its absolute commands, which stay linear in the numbers written, so moving paths still interpolate.
export function shiftDown(d, dy) {
  return subpaths(d).map((sp) => write(sp.map(([c, ...v]) => {
    if (c === 'Z') return [c];
    if (c === 'A') return [c, ...v.slice(0, 6), n(v[6] + dy)];
    return [c, ...v.map((x, i) => (i % 2 ? n(x + dy) : x))];
  }))).join('');
}

const FILTER = /^url\(#hi-[^)]+\)$/;

/**
 * Replaces each highlight filter in tree with masked white bands. make(tag, attrs, children) builds an element; k is the id key of the icon's ids. The filter attribute is removed; the filter definitions are left to the caller.
 */
export function highlightsToMasks(tree, make, k) {
  let defs = null;
  const groups = [];
  const visit = (node) => {
    for (const c of node.children) {
      if (typeof c === 'string') continue;
      if (c.tag === 'defs' && !defs) defs = c;
      if (FILTER.test(c.getAttribute('filter') || '')) groups.push(c);
      visit(c);
    }
  };
  visit(tree);
  if (!groups.length) return 0;
  if (!defs) {
    defs = make('defs', {}, []);
    tree.children.unshift(defs);
  }
  let count = 0;
  for (const g of groups) {
    g.removeAttribute('filter');
    // Each filled path of the group gets its bands just after it, among its siblings, so that its own transform and the groups round it apply to them as to the path, and what is drawn later covers them.
    const lit = (node) => {
      const out = [];
      for (const c of node.children) {
        if (typeof c === 'string') { out.push(c); continue; }
        if (c.tag === 'g') { lit(c); out.push(c); continue; }
        out.push(c);
        const d = c.getAttribute('d');
        if (c.tag !== 'path' || !d || (c.getAttribute('fill') || '') === 'none') continue;
        const rule = c.getAttribute('fill-rule') ? { 'fill-rule': c.getAttribute('fill-rule') } : {};
        // A path's own clip or mask goes on a group round its bands, which takes its transform with it: both are in the user space the transform sets up.
        const own = Object.fromEntries(['transform', 'clip-path', 'mask'].map((a) => [a, c.getAttribute(a)]).filter(([, v]) => v));
        const bands = [];
        for (const [dy, op] of BANDS) {
          const id = `hl-${k}-${count++}`;
          defs.children.push(make('mask', { id, maskUnits: 'userSpaceOnUse', ...REGION }, [
            make('rect', { ...REGION, fill: '#fff' }, []),
            make('path', { d: shiftDown(d, dy), fill: '#000', ...rule }, [])
          ]));
          bands.push(make('path', { d, fill: '#fff', 'fill-opacity': op, ...rule, mask: `url(#${id})` }, []));
        }
        if (own['clip-path'] || own.mask) out.push(make('g', own, bands));
        else {
          if (own.transform) for (const b of bands) b.setAttribute('transform', own.transform);
          out.push(...bands);
        }
      }
      node.children = out;
    };
    lit(g);
  }
  return count;
}
