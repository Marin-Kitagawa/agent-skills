import { defineIcon, rp, at, scaleAt } from '../packages/core/src/kit.js';
import { solid } from './_devices.js';
import { ink, move } from './_iot.js';

const CORNER = ['M5.4 8V5.4A3 3 0 0 1 8.4 2.4H11', 'M20 2.4H22.6A3 3 0 0 1 25.6 5.4V8', 'M25.6 17V19.6A3 3 0 0 1 22.6 22.6H20', 'M11 22.6H8.4A3 3 0 0 1 5.4 19.6V17'];

export default defineIcon({
  name: 'device-simulator',
  zh: '设备模拟器',
  category: 'development',
  tags: ['virtual device', 'emulator', 'test device', 'mock', '虚拟设备'],
  // Four corners outline a device that isn't there, with a play button to run it; on hover the corners spread and the triangle grows.
  svg: (u) => `${[0, 1, 2, 3].map((i) => ink(CORNER[i], 'c' + i)).join('')}
      <g data-n="p">${solid(u, rp([[11.2, 7], [20.7, 12.5], [11.2, 18]], 1.2), u.upS)}</g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, y], i) => move(E['c' + i], x * p.o, y * p.o));
    at(E.p, { transform: scaleAt(1 + 0.16 * p.o, 15.5, 12.5) });
  }
});
