import { defineIcon, f, WHITE, rp, circ, at } from '../packages/core/src/kit.js';
import { solid, span } from './_devices.js';
import { front } from './_w2-devices.js';
import { spot } from './_iot.js';

const PINS = [[10, 10.4], [15.5, 10.4], [21, 10.4], [12.8, 14.8], [18.2, 14.8]];

export default defineIcon({
  name: 'serial-port',
  zh: '串口',
  category: 'devices',
  tags: ['com port', 'rs232', 'db9', 'serial connector', '串行接口'],
  // A serial connector with five pins; on hover data runs through the pins.
  svg: (u) => `${solid(u, rp([[2.2, 3.2], [28.8, 3.2], [25.4, 21.8], [5.6, 21.8]], [3.6, 3.6, 4, 4]), u.loS)}
      ${front(u, rp([[6, 6.2], [25, 6.2], [22.8, 18.8], [8.2, 18.8]], [2, 2, 2.4, 2.4]))}
      ${PINS.map(([x, y], i) => spot(circ(x, y, 1.6)) + spot(circ(x, y, 1.6), 'm' + i, WHITE)).join('')}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    PINS.forEach((_, i) => at(E['m' + i], { opacity: f(span(p.o, i * 0.15, i * 0.15 + 0.35)) }));
  }
});
