import { defineIcon, f, WHITE, R, rp, circ, at } from '../packages/core/src/kit.js';
import { back, front } from './_w2-devices.js';
import { ink, move } from './_iot.js';

export default defineIcon({
  name: 'air-fryer',
  zh: '空气炸锅',
  category: 'kitchen',
  tags: ['fryer', 'oil free fryer', 'hot air cooker', 'frying basket', '炸锅'],
  // An air fryer with a dial over its basket; on hover the dial turns and the grip is pulled.
  svg: (u) => `${back(u, rp(R(5, 0.6, 21, 23.6), [8, 8, 4, 4]))}
      ${front(u, rp(R(5, 11.4, 21, 12.8), [1, 1, 4, 4]))}
      <path d="${circ(15.5, 6.2, 3.2)}" ${WHITE}/><g data-n="m">${ink('M15.5 6.2V4.6')}</g><g data-n="g">${ink('M15.5 15.4V19')}</g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.m, { transform: `rotate(${f(130 * p.o)} 15.5 6.2)` });
    move(E.g, 0, 1.4 * p.o);
  }
});
