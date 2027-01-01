import { defineIcon, f, rp, at } from '../packages/core/src/kit.js';
import { solid, arcPath } from './_devices.js';
import { ink, spot } from './_iot.js';

export default defineIcon({
  name: 'factory-reset',
  zh: '恢复出厂',
  category: 'devices',
  tags: ['reset device', 'restore defaults', 'factory settings', 'erase settings', '出厂设置'],
  // A factory in an arrow turning backwards; on hover the arrow goes once round it.
  svg: (u) => `<g data-n="r">${ink(arcPath(15.5, 13, 9.6, -25, 288), '', 2.8)}
      ${spot(rp([[10.51, 0.87], [7.09, 6.33], [13.47, 7.22]], 0.8))}</g>${solid(u, rp([[10.8, 17], [10.8, 8.8], [15.4, 11.6], [15.4, 8.8], [20.4, 11.8], [20.4, 17]], [1.2, 0.6, 0.4, 0.6, 0.6, 1.2]), u.loS)}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.r, { transform: `rotate(${f(-360 * p.o)} 15.5 13)` });
  }
});
