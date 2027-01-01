import { defineIcon, at, scaleAt } from '../packages/core/src/kit.js';
import { blink, ink, flat } from './_iot.js';

export default defineIcon({
  name: 'device-diagnosis',
  zh: '设备诊断',
  category: 'devices',
  tags: ['device health', 'health check', 'self test', 'fault detection', '故障诊断'],
  // A device with a pulse running over it; on hover the pulse beats and the lights blink.
  svg: (u) => `<g data-n="c">${ink('M4.8 6.2H9.8L12.8 2L17.8 9.6L20.4 6.2H26.2', '', 2.4)}</g>${flat(u, 13.8)}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.c, { transform: scaleAt(1, 15.5, 6, 1 + 0.24 * p.o) });
    at(E.a, { opacity: blink(p.o, 0, 0.5) });
    at(E.b, { opacity: blink(p.o, 0.3, 0.9) });
  }
});
