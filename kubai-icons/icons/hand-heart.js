import { defineIcon, f, OL, at } from '../packages/core/src/kit.js';
import { palmUp, piece, seams } from './_hands.js';

const H = palmUp();
const HEART = 'M0 9.6C-5.5 5.6 -10.9 1.4 -10.9 -3.6C-10.9 -7 -8.3 -9.6 -5.1 -9.6C-2.9 -9.6 -1.1 -8.4 0 -6.6C1.1 -8.4 2.9 -9.6 5.1 -9.6C8.3 -9.6 10.9 -7 10.9 -3.6C10.9 1.4 5.5 5.6 0 9.6Z';

export default defineIcon({
  name: 'hand-heart',
  zh: '关爱',
  category: 'people',
  tags: ['care', 'charity', 'donate', 'kindness', 'volunteer', 'love', 'support', '公益'],
  // An open hand holding up a heart between the thumb and fingertips; on hover the heart beats
  // in the palm.
  svg: (u) => `<g data-n="h"><g filter="${u.sh}"><g filter="${u.hi}"><path d="${HEART}" fill="${u.upS}"/></g></g><path d="${HEART}" ${OL}/></g>
    <clipPath id="${u.id('hd')}"><path d="${H.d}"/></clipPath>${piece(u, H.d, u.upS)}
    <path d="${H.cuff}" clip-path="url(#${u.id('hd')})" fill="${u.loS}"/>${seams(H.seam, u.id('hd'))}`,
  target: (h) => ({ s: h ? 0.68 : 0.6 }),
  draw(p, E) {
    // Scaled about the heart's tip, which rests in the palm.
    at(E.h, { transform: `translate(19.2 14) scale(${f(p.s)}) translate(0 -9.6)` });
  }
});
