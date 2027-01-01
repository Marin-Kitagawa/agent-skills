import { defineIcon, f, SOFTS, WHITE, circ, at } from '../packages/core/src/kit.js';
import { solid } from './_devices.js';
import { ink, move } from './_iot.js';

const DIAL = 'M5.6 14.4A1.4 1.4 0 0 1 4.2 13A11.3 11.3 0 0 1 26.8 13A1.4 1.4 0 0 1 25.4 14.4Z', INNER = 'M7.4 11.8A8.2 8.2 0 0 1 23.6 11.8Z';

export default defineIcon({
  name: 'device-calibration',
  zh: '设备校准',
  category: 'devices',
  tags: ['calibrate', 'zero adjustment', 'sensor calibration', 'fine tuning', '调校'],
  // A dial over a slider; on hover the knob slides and the needle follows it.
  svg: (u) => `${solid(u, DIAL, u.loS)}
      <path d="${INNER}" ${WHITE}/><g data-n="m">${ink('M15.5 11.6V6.8')}</g>${ink('M4.6 20.8H26.4', '', 2.4, SOFTS)}
      <g data-n="k">${solid(u, circ(15.5, 20.8, 3), u.upS)}</g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.m, { transform: `rotate(${f(38 * p.o)} 15.5 11.6)` });
    move(E.k, 6 * p.o);
  }
});
