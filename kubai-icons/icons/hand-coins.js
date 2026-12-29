import { defineIcon, f, rr, at, clamp01 } from '../packages/core/src/kit.js';
import { back } from './_commerce-charts.js';
import { palmUp, piece, seams } from './_hands.js';

const H = palmUp();
const slab = (y) => rr(14.4, y, 9.6, 4.4, 2.2);

export default defineIcon({
  name: 'hand-coins',
  zh: '付款',
  category: 'commerce',
  tags: ['pay', 'payment', 'donate', 'tip', 'salary', 'money', 'hand', '支付', '捐赠'],
  fit: [1.03, 0, -1.3],
  variants: ['plus', 'check', 'heart'],
  // An open hand holding a short stack of coins, the thumb and fingertips in front of it; on
  // hover one more coin drops onto it.
  svg: (u) => `<g data-n="drop">${back(u, slab(0), u.upS)}</g>
    ${back(u, slab(9.4), u.upS)}${back(u, slab(5.8), u.upS)}
    <clipPath id="${u.id('h')}"><path d="${H.d}"/></clipPath>${piece(u, H.d, u.upS)}
    <path d="${H.cuff}" clip-path="url(#${u.id('h')})" fill="${u.loS}"/>${seams(H.seam, u.id('h'))}`,
  target: (h) => ({ y: h ? 2.2 : -3.2, o: h ? 1 : 0 }),
  draw(p, E) { at(E.drop, { transform: `translate(0 ${f(p.y)})`, opacity: f(clamp01(p.o * 2)) }); }
});
