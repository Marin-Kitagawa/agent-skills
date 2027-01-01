import { defineIcon, f, DEEP, DEEPS, rp, rr, circ, at } from '../packages/core/src/kit.js';
import { back, front } from './_w2-devices.js';

export default defineIcon({
  name: 'robot-mower',
  zh: '割草机器人',
  category: 'home',
  tags: ['lawn mower', 'robotic mower', 'lawn', 'garden robot', 'grass', '割草机', '草坪'],
  variants: ['check', 'x', 'alert', 'bolt', 'cog'],
  // A robot mower with a big rear wheel and grass ahead of it; on hover it rolls forward and
  // the grass in front is cut short.
  svg: (u) => `<path data-n="gr" fill="none" stroke-width="2.2" stroke-linecap="round" ${DEEPS}/>
      <g data-n="mw"><path d="${rr(6.6, 2.8, 5.4, 3.4, 1.2)}" ${DEEP}/>
        ${back(u, rp([[3.4, 5.2], [13.6, 5.2], [21.4, 12], [21.4, 18.8], [3.4, 18.8]], [3.4, 3, 2.4, 1.8, 1.8]))}
        ${front(u, circ(9, 17.4, 5))}<path d="${circ(9, 17.4, 1.7)}" ${DEEP}/>
        ${front(u, circ(18.4, 19.6, 2.8))}</g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.mw, { transform: `translate(${f(1.3 * p.o)} 0)` });
    at(E.gr, { d: `M24.6 21.3V${f(15.6 + 3.4 * p.o)}M28 21.3V${f(11 + 8 * p.o)}` });
  }
});
