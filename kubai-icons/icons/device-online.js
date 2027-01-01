import { defineIcon, at, scaleAt } from '../packages/core/src/kit.js';
import { blink, ink, flat } from './_iot.js';

export default defineIcon({
  name: 'device-online',
  zh: '设备在线',
  category: 'devices',
  tags: ['connected device', 'online status', 'device ready', 'available', '在线状态'],
  // A device with a check over it; on hover the check grows and its lights blink in turn.
  svg: (u) => `<g data-n="c">${ink('M10.4 5.6L14.2 9.4L21.4 2.2', '', 2.8)}</g>${flat(u, 13.8)}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.c, { transform: scaleAt(1 + 0.18 * p.o, 15.9, 5.8) });
    at(E.a, { opacity: blink(p.o, 0, 0.5) });
    at(E.b, { opacity: blink(p.o, 0.3, 0.9) });
  }
});
