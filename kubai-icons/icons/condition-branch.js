import { defineIcon, f, rp, circ, at } from '../packages/core/src/kit.js';
import { solid, span } from './_devices.js';
import { back } from './_w2-devices.js';
import { ink, lit } from './_iot.js';

export default defineIcon({
  name: 'condition-branch',
  zh: '条件分支',
  category: 'development',
  tags: ['if else', 'decision', 'branching', 'flow control', '判断分支'],
  // A diamond for the test and two results below it; on hover the results light up one after the other.
  svg: (u) => `${ink('M15.5 13V17.4M6.4 21V19.4A2 2 0 0 1 8.4 17.4H22.6A2 2 0 0 1 24.6 19.4V21')}
      ${back(u, rp([[15.5, 0], [23, 7.5], [15.5, 15], [8, 7.5]], 1.6))}
      ${[6.4, 24.6].map((x, i) => solid(u, circ(x, 21.4, 2.9), u.upS) + lit(u, 'n' + i, circ(x, 21.4, 2.9))).join('')}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.n0, { opacity: f(span(p.o, 0, 0.55)) });
    at(E.n1, { opacity: f(span(p.o, 0.4, 1)) });
  }
});
