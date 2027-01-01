import { defineIcon, R, rp, circ, wave } from '../packages/core/src/kit.js';
import { solid, span } from './_devices.js';
import { back } from './_w2-devices.js';
import { ink, move } from './_iot.js';

export default defineIcon({
  name: 'multi-tenant',
  zh: '多租户',
  category: 'people',
  tags: ['tenants', 'workspace isolation', 'shared platform', 'organizations', '租户管理'],
  // Two people on one platform; on hover they rise one after the other.
  svg: (u) => `${[9, 22].map((x, i) => `<g data-n="t${i}">${back(u, rp(R(x - 5.4, 10, 10.8, 8.2), [4.8, 4.8, 1.4, 1.4]))}
      ${solid(u, circ(x, 4.8, 3.4), u.upS)}</g>`).join('')}
      ${ink('M4.4 22.4H26.6', '', 2.6)}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    move(E.t0, 0, -1.8 * wave(p.o, (t) => Math.sin(Math.PI * span(t, 0, 0.7))));
    move(E.t1, 0, -1.6 * p.o);
  }
});
