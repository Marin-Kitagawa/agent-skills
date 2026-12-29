import { defineIcon, f, at } from '../packages/core/src/kit.js';
import { hand, piece, seams } from './_hands.js';

// Three wide curled fingers over the palm (one outline, see _hands.js); `dn` draws them down.
const grab = (dn) => hand({ xs: [10.4, 15.2, 20, 24.8], tops: [4.8 + 0.8 * dn, 2.6 + dn, 4.4 + 1.2 * dn], b: 24, R: 7.2, Rh: 9, cx: 15.8, tip: [6.2, 13], rt: 1.8, j: 16.2, slit: 13.4 + 0.6 * dn });

export default defineIcon({
  name: 'hand-grab',
  zh: '抓取',
  category: 'interface',
  tags: ['grab', 'drag', 'pan', 'fist', 'hold', 'move', 'grabbing', '拖拽', '抓手'],
  fit: [1.1, 0.4, -1.1],
  // A hand closed round something, the curled fingers in one outline with the palm; on hover it
  // grips tighter, the knuckles drawing down.
  svg: (u) => { const H = grab(0); return `<clipPath id="${u.id('h')}"><path data-n="c" d="${H.d}"/></clipPath>${piece(u, H.d, u.upS, 'g')}${seams(H.seams, u.id('h'), 's')}`; },
  target: (h) => ({ y: h ? 1.6 : 0 }),
  draw(p, E) {
    const H = grab(p.y);
    for (const k of ['g', 'gO', 'c']) at(E[k], { d: H.d });
    at(E.s, { d: H.seams });
  }
});
