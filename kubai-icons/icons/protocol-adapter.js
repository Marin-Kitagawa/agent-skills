import { defineIcon, KR, rp, rr, circ } from '../packages/core/src/kit.js';
import { solid } from './_devices.js';
import { ink, spot, move } from './_iot.js';

export default defineIcon({
  name: 'protocol-adapter',
  zh: '协议转换',
  category: 'development',
  tags: ['protocol converter', 'adapter', 'translate protocol', 'modbus', '协议适配'],
  // Two shapes, one round and one square, with an arrow from each to the other; on hover the arrows move on.
  svg: (u) => `${solid(u, circ(9, 6.8, 5.6), u.loS)}
      ${solid(u, rr(16.2, 12.8, 11.4, 11, KR), u.upS)}
      <g data-n="g">${ink('M18 3.2H20A2 2 0 0 1 22 5.2V6.4')}
      ${spot(rp([[18.6, 6.2], [25.4, 6.2], [22, 10.2]], 0.5))}</g><g data-n="k">${ink('M13 21.6H11A2 2 0 0 1 9 19.6V18.6')}
      ${spot(rp([[5.6, 18.8], [12.4, 18.8], [9, 14.8]], 0.5))}</g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    move(E.g, 0, 1.3 * p.o);
    move(E.k, 0, -1.3 * p.o);
  }
});
