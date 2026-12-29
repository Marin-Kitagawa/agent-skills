import { defineIcon, f, at } from '../packages/core/src/kit.js';
import { hand, piece, seams } from './_hands.js';

// The index finger up and the other three folded, all in one outline with the palm and thumb
// (see _hands.js); `top` is the index finger's tip.
const point = (top) => hand({ xs: [10.4, 14, 17.6, 21.2, 24.8], tops: [top, 9, 10.2, 11.4], b: 24, R: 7.2, Rh: 7.2, cx: 15.2, tip: [6.2, 12], rt: 1.8, j: 15.6, slit: 15 });

export default defineIcon({
  name: 'pointer',
  zh: '手型',
  category: 'interface',
  tags: ['hand', 'pointer', 'tap', 'click', 'touch', 'link', '点击'],
  fit: [1.08, 0.9, -0.8],
  // A pointing hand that taps on hover: the hand dips and the finger bends down.
  svg: (u) => { const H = point(1.2); return `<g data-n="hand"><clipPath id="${u.id('h')}"><path data-n="c" d="${H.d}"/></clipPath>${piece(u, H.d, u.upS, 'g')}${seams(H.seams, u.id('h'), 's')}</g>`; },
  target: (h) => ({ top: h ? 4.2 : 1.2, y: h ? 0.6 : 0 }),
  draw(p, E) {
    const H = point(p.top);
    for (const k of ['g', 'gO', 'c']) at(E[k], { d: H.d });
    at(E.s, { d: H.seams });
    at(E.hand, { transform: `translate(0 ${f(p.y)})` });
  }
});
