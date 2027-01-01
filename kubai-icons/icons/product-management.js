import { defineIcon, KR, WHITES, R, rp, rr } from '../packages/core/src/kit.js';
import { solid } from './_devices.js';
import { back } from './_w2-devices.js';
import { signal, signalOut, ink, move } from './_iot.js';

export default defineIcon({
  name: 'product-management',
  zh: '产品管理',
  category: 'devices',
  tags: ['product catalog', 'product line', 'device product', 'manage products', '产品列表'],
  // A product box with a wireless signal on it; on hover the lid lifts and the signal goes out.
  svg: (u) => `${back(u, rp(R(4.4, 6, 22.2, 18), [1, 1, KR, KR]))}
      ${signal(15.5, 20.2, { dot: 1.6, r: [4.2, 7.8], a: [44, 40], w: 2 })}
      <g data-n="l">${solid(u, rr(2.8, 1.6, 25.4, 7, 2.2), u.upS)}
      ${ink('M15.5 2.8V7.4', '', 2.6, WHITES)}</g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    move(E.l, 0, -1.4 * p.o);
    signalOut(p.o, E);
  }
});
