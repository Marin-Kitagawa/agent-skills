import { defineIcon, f, rr, at } from '../packages/core/src/kit.js';
import { solid, span } from './_devices.js';
import { pointer, lit, move } from './_iot.js';

const X = [3, 12, 21], BOX = (x) => rr(x, 16.6, 7, 7, 2);

export default defineIcon({
  name: 'canary-release',
  zh: '灰度发布',
  category: 'development',
  tags: ['gradual rollout', 'staged rollout', 'phased release', 'partial release', '分批发布'],
  // An arrow over three groups of devices, the first one updated; on hover the others follow.
  svg: (u) => `${pointer('up', 15.5, 12.6, 15.5, 1.8)}
      ${X.map((x, i) => solid(u, BOX(x), u.upS) + lit(u, 'm' + i, BOX(x))).join('')}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    move(E.up, 0, -1.4 * p.o);
    at(E.m0, { opacity: 1 });
    [1, 2].forEach((k) => at(E['m' + k], { opacity: f(span(p.o, (k - 1) * 0.35, (k - 1) * 0.35 + 0.5)) }));
  }
});
