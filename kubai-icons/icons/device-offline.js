import { defineIcon, f, at, scaleAt } from '../packages/core/src/kit.js';
import { ink, flat } from './_iot.js';

export default defineIcon({
  name: 'device-offline',
  zh: '设备离线',
  category: 'devices',
  tags: ['disconnected device', 'offline status', 'device lost', 'unavailable', '离线状态'],
  // A device with a cross over it; on hover its two lights go out.
  svg: (u) => `<g data-n="c">${ink('M12 2.2L19 9.2M19 2.2L12 9.2', '', 2.8)}</g>${flat(u, 13.8)}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.c, { transform: scaleAt(1 + 0.16 * p.o, 15.5, 5.7) });
    at(E.a, { opacity: f(1 - 0.75 * p.o) });
    at(E.b, { opacity: f(1 - 0.75 * p.o) });
  }
});
