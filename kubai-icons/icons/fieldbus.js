import { defineIcon, f, WHITE, rr, circ, at } from '../packages/core/src/kit.js';
import { solid, span } from './_devices.js';
import { ink, spot, lit } from './_iot.js';

const BOX = [[3.8, 0.8], [16.8, 0.8], [10.3, 16.6]];

export default defineIcon({
  name: 'fieldbus',
  zh: '总线',
  category: 'devices',
  tags: ['modbus', 'can bus', 'data bus', 'rs485', '现场总线'],
  // Three devices on one bus; on hover they answer one after another.
  svg: (u) => `${ink('M3.6 12.5H27.4M9 8V12.5M22 8V12.5M15.5 12.5V17', '', 2.4)}
      ${BOX.map(([x, y], i) => solid(u, rr(x, y, 10.4, 7.6, 2), i === 2 ? u.upS : u.loS) + lit(u, 'm' + i, rr(x, y, 10.4, 7.6, 2)) + spot(circ(x + 5.2, y + 3.8, 1.4), '', WHITE)).join('')}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    BOX.forEach((_, i) => at(E['m' + i], { opacity: f(span(p.o, i * 0.25, i * 0.25 + 0.45)) }));
  }
});
