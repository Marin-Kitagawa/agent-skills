import { defineIcon, rp, circ } from '../packages/core/src/kit.js';
import { solid } from './_devices.js';
import { back } from './_w2-devices.js';
import { signal, signalOut, ink } from './_iot.js';

export default defineIcon({
  name: 'smart-valve',
  zh: '智能水阀',
  category: 'home',
  tags: ['water valve', 'shutoff valve', 'valve controller', 'solenoid valve', '阀门'],
  fit: [1, 0, 0.4],
  // A pipe valve with a wireless signal over it; on hover the signal goes out.
  svg: (u) => `${ink('M15.5 13.6V18')}
      ${back(u, rp([[3, 11.6], [15.8, 18], [3, 24.4]], [1.8, 0.6, 1.8]))}
      ${back(u, rp([[28, 11.6], [28, 24.4], [15.2, 18]], [1.8, 1.8, 0.6]))}
      ${solid(u, circ(15.5, 18, 2.9), u.upS)}
      ${signal(15.5, 9.8, { dot: 1.6, r: [4.8, 8.8], a: [44, 40], w: 2.2, deep: true })}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    signalOut(p.o, E);
  }
});
