import { defineIcon, SOFTS, rp, circ } from '../packages/core/src/kit.js';
import { solid } from './_devices.js';
import { ink, spot, move } from './_iot.js';

export default defineIcon({
  name: 'version-rollback',
  zh: '版本回滚',
  category: 'development',
  tags: ['rollback', 'revert version', 'restore version', 'undo release', '回退版本'],
  // Two versions on a line and an arrow that jumps back to the first; on hover the current one slides back towards it.
  svg: (u) => `${ink('M7.4 18H24', '', 2.2, SOFTS)}
      ${solid(u, circ(7.4, 18, 4.4), u.upS)}
      <g data-n="n">${spot(circ(24, 18, 3))}</g>${ink('M24 11.6V6.4A3.6 3.6 0 0 0 20.4 2.8H11A3.6 3.6 0 0 0 7.4 6.4V7.4', 'j')}
      ${spot(rp([[3.8, 7.2], [11, 7.2], [7.4, 11.4]], 0.5), 'h')}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    move(E.n, -7 * p.o);
    move(E.h, 0, 0.6 * p.o);
  }
});
