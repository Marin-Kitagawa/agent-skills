import { defineIcon, f, SOFTS, WHITE, circ, at, scaleAt } from '../packages/core/src/kit.js';
import { solid, span } from './_devices.js';
import { ink, lit } from './_iot.js';

const X = [6, 15.5, 25];

export default defineIcon({
  name: 'approval',
  zh: '审批',
  category: 'files',
  tags: ['approve', 'approval flow', 'sign off', 'review passed', '审核'],
  // A seal with a check over the three steps it passed; on hover the steps light up in turn.
  svg: (u) => `${solid(u, circ(15.5, 8.6, 8.2), u.loS)}
      <path d="${circ(15.5, 8.6, 5.8)}" ${WHITE}/><g data-n="c">${ink('M12.8 8.8L14.8 10.8L18.4 6.8')}</g>${ink('M6 21.6H25', '', 2.2, SOFTS)}
      ${X.map((x, i) => solid(u, circ(x, 21.6, 2.4), u.upS) + lit(u, 'm' + i, circ(x, 21.6, 2.4))).join('')}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.c, { transform: scaleAt(1 + 0.16 * p.o, 15.5, 8.8) });
    X.forEach((_, i) => at(E['m' + i], { opacity: f(span(p.o, i * 0.25, i * 0.25 + 0.45)) }));
  }
});
