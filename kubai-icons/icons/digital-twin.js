import { defineIcon, KR, R, rp, circ, at } from '../packages/core/src/kit.js';
import { back } from './_w2-devices.js';
import { blink, ink, spot } from './_iot.js';

const ROWS = [3.6, 9.5, 15.5, 21.4];

export default defineIcon({
  name: 'digital-twin',
  zh: '数字孪生',
  category: 'devices',
  tags: ['virtual model', 'replica', 'simulation', 'mirror', '孪生'],
  // Half a solid device and its other half made of dots; on hover the dots light up row by row.
  svg: (u) => `${back(u, rp(R(3.2, 2, 9.6, 21), [KR, 0.4, 0.4, KR]))}
      ${ink('M16 1.2V23.8')}
      ${ROWS.map((y, i) => `<g data-n="d${i}">${spot(circ(20.6, y, 1.6) + circ(26, y, 1.6))}</g>`).join('')}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    ROWS.forEach((_, i) => at(E['d' + i], { opacity: blink(p.o, i * 0.18, i * 0.18 + 0.46) }));
  }
});
