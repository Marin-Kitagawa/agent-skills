import { defineIcon, SOFTS, at } from '../packages/core/src/kit.js';
import { arcPath } from './_devices.js';
import { ink, move } from './_iot.js';

export default defineIcon({
  name: 'data-usage',
  zh: '流量用量',
  category: 'devices',
  tags: ['data traffic', 'bandwidth usage', 'data plan', 'network usage', '流量统计'],
  // A gauge round an arrow up and one down; on hover the gauge fills and the arrows move.
  svg: (u) => `${ink(arcPath(15.5, 13, 11, -140, 140), '', 3.4, SOFTS)}
      ${ink('', 'g', 3.4)}
      <g data-n="up">${ink('M11.9 17.2V8.8M9.5 11.2L11.9 8.8L14.3 11.2')}</g><g data-n="dn">${ink('M19.1 8.8V17.2M16.7 14.8L19.1 17.2L21.5 14.8')}</g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.g, { d: arcPath(15.5, 13, 11, -140, -20 + 100 * p.o) });
    move(E.up, 0, -1.2 * p.o);
    move(E.dn, 0, 1.2 * p.o);
  }
});
