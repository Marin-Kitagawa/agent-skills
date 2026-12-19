// Splits an icon's markup into layers at its drop shadows, for toolkits that cast shadows themselves rather than through SVG filters (MyGo and NSGo).
//
// The library casts the drop shadow from the parts it marks (render.js, the sh- filter), each part's shadow falling under that part but over what is drawn before it. To draw that without filters, the markup becomes layers in drawing order: a layer of what comes before the first shadowed part, a layer of that part, a layer of what comes after it, and so on, always alternating, so that layers 1, 3, 5 … are the shadowed ones and the others plain (and possibly empty). Each layer keeps the groups round its elements, so transforms, clip paths and masks apply as before. The runtime draws the layers in order, casting a shadow under each shadowed one.
//
// The markup written is the definitions, then each layer introduced by PLAIN or SHADOW; removing the two markers gives back the whole icon.

export const PLAIN = '\u001e';
export const SHADOW = '\u001f';

// Elements that are not drawn where they stand: they go with the definitions.
const DEFINITION = new Set(['defs', 'mask', 'clipPath', 'linearGradient', 'radialGradient', 'pattern', 'filter', 'symbol', 'style']);

/**
 * Writes the layers of tree, whose shadowed groups carry the attribute mark (which is removed). serialize is the library's (render.js).
 */
export function layerMarkup(tree, mark, serialize) {
  const defs = [];
  const body = [];
  for (const c of tree.children) {
    if (typeof c === 'string') continue;
    (DEFINITION.has(c.tag) ? defs : body).push(c);
  }
  // Each drawn element's layer, by drawing order. A shadowed group, with all it holds, is one layer; what follows it starts the next plain one.
  const layerOf = new Map();
  let cur = 0;
  const assign = (node, within) => {
    for (const c of node.children) {
      if (typeof c === 'string') continue;
      if (DEFINITION.has(c.tag)) { defs.push(c); continue; }
      const shadowed = within === null && c.getAttribute(mark) !== null;
      let here = within;
      if (shadowed) { here = cur % 2 ? cur + 2 : cur + 1; cur = here; }
      if (c.tag === 'g') assign(c, here);
      else layerOf.set(c, here ?? cur);
      if (shadowed) cur++;
    }
  };
  assign({ children: body }, null);
  const count = cur + 1;
  // Definitions nested in the body went to the definitions (assign), so each layer can use them.
  const detach = (node) => {
    node.children = node.children.filter((c) => typeof c === 'string' || !DEFINITION.has(c.tag));
    for (const c of node.children) if (typeof c !== 'string' && c.tag === 'g') detach(c);
  };
  for (const b of body) if (b.tag === 'g') detach(b);
  // A copy of node holding only the drawn elements of layer i, or null when it holds none.
  const prune = (node, i) => {
    if (node.tag !== 'g') return layerOf.get(node) === i ? node : null;
    const kids = node.children.map((c) => (typeof c === 'string' ? null : prune(c, i))).filter(Boolean);
    if (!kids.length) return null;
    const copy = Object.create(Object.getPrototypeOf(node));
    Object.assign(copy, { tag: node.tag, attrs: new Map(node.attrs), children: kids });
    copy.attrs.delete(mark);
    return copy;
  };
  let out = defs.map(serialize).join('');
  for (let i = 0; i < count; i++) {
    out += i % 2 ? SHADOW : PLAIN;
    out += body.map((b) => prune(b, i)).filter(Boolean).map(serialize).join('');
  }
  return out;
}
