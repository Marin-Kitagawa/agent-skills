import { defineIcon, WHITES, R, rp } from '../packages/core/src/kit.js';
import { solid } from './_devices.js';
import { back } from './_w2-devices.js';
import { ink, move } from './_iot.js';

export default defineIcon({
  name: 'rice-cooker',
  zh: '电饭煲',
  category: 'kitchen',
  tags: ['rice pot', 'cooker', 'smart cooker', 'steamed rice', '电饭锅'],
  // A rice cooker; on hover its lid lifts as the rice is done.
  svg: (u) => `<g data-n="l">${solid(u, rp(R(5, 1.4, 21, 8.6), [6.4, 6.4, 1, 1]), u.upS)}</g>${back(u, rp(R(3.4, 9.6, 24.2, 14), [1.6, 1.6, 6, 6]))}
      ${ink('M12.6 16.2H18.4', '', 2.2, WHITES)}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    move(E.l, 0, -1.7 * p.o);
  }
});
