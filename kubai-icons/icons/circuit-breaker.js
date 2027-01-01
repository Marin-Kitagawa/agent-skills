import { defineIcon, KR, WHITE, rr } from '../packages/core/src/kit.js';
import { back } from './_w2-devices.js';
import { spot, move } from './_iot.js';

export default defineIcon({
  name: 'circuit-breaker',
  zh: '断路器',
  category: 'power',
  tags: ['breaker', 'fuse box', 'air switch', 'distribution box', '空气开关'],
  // Two circuit breakers, one lever up and one down; on hover the lowered one is pushed up.
  svg: (u) => `${[3, 16.6].map((x) => back(u, rr(x, 1.2, 11.4, 22.6, KR)) + `<path d="${rr(x + 3, 5, 5.4, 15, 1.4)}" ${WHITE}/>`).join('')}
      ${spot(rr(7, 6, 3.4, 6, 0.9))}
      <g data-n="l">${spot(rr(20.6, 13, 3.4, 6, 0.9))}</g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    move(E.l, 0, -7 * p.o);
  }
});
