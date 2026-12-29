import { defineIcon, f, clamp01, rattle, at } from '../packages/core/src/kit.js';
import { hand, piece, seams } from './_hands.js';

// One outline: four fingers side by side, the middle one longest, a round palm and the thumb
// leaning out from the first finger's root (see _hands.js).
const H = hand({ xs: [10.4, 14, 17.6, 21.2, 24.8], tops: [4.2, 1.6, 2.6, 5.2], b: 24, R: 7.2, Rh: 9, cx: 15.8, tip: [6.2, 12.4], rt: 1.8, j: 15.6, slit: 13.4 });

export default defineIcon({
  name: 'hand',
  zh: '举手',
  category: 'people',
  tags: ['raise hand', 'wave', 'hello', 'stop', 'palm', 'hi', '挥手'],
  fit: [1.06, 0.5, -0.5],
  // A raised open hand in one piece, the fingers told apart by seams; on hover it waves from the
  // wrist and comes to rest upright.
  svg: (u) => `<g data-n="f"><clipPath id="${u.id('h')}"><path d="${H.d}"/></clipPath>${piece(u, H.d, u.upS)}${seams(H.seams, u.id('h'))}</g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) { at(E.f, { transform: `rotate(${f(rattle(clamp01(p.o), 14, 3))} 17.2 24)` }); }
});
