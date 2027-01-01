import { defineIcon, f, SOFTS, WHITE, circ, at } from '../packages/core/src/kit.js';
import { span } from './_devices.js';
import { ink, spot } from './_iot.js';

const LAMPS = [[7.4, 4], [16, 4], [15.5, 12.5], [15, 21], [23.6, 21]];

export default defineIcon({
  name: 'light-strip',
  zh: '灯带',
  category: 'home',
  tags: ['led strip', 'strip light', 'ambient light', 'tape light', '氛围灯'],
  // A strip bent back and forth with five lamps on it; on hover they light up along it.
  svg: (u) => `${ink('M5.6 4H20.6A4.25 4.25 0 0 1 20.6 12.5H10.4A4.25 4.25 0 0 0 10.4 21H25.4', '', 5.4, SOFTS)}
      ${LAMPS.map(([x, y], i) => spot(circ(x, y, 1.7)) + spot(circ(x, y, 1.7), 'l' + i, WHITE)).join('')}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    LAMPS.forEach((_, i) => at(E['l' + i], { opacity: f(span(p.o, i * 0.16, i * 0.16 + 0.34)) }));
  }
});
