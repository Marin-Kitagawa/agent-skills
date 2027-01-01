import { defineIcon, KR, f, rr, at } from '../packages/core/src/kit.js';
import { solid } from './_devices.js';
import { blink, ink, lit, flat } from './_iot.js';

const SUB = rr(15.2, 14.6, 12.4, 8.8, KR);

export default defineIcon({
  name: 'sub-device',
  zh: '子设备',
  category: 'devices',
  tags: ['child device', 'gateway child', 'nested device', 'device hierarchy', '下挂设备'],
  // A main device with a smaller one wired to it; on hover the smaller one lights up.
  svg: (u) => `${ink('M8.4 12V17Q8.4 19 10.4 19H14.6')}
      ${flat(u, 1.6, 10.4)}
      ${solid(u, SUB, u.upS)}
      ${lit(u, 'on', SUB)}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.on, { opacity: f(p.o) });
    at(E.b, { opacity: blink(p.o, 0, 0.6) });
  }
});
