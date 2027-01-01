import { defineIcon, SOFTS, circ } from '../packages/core/src/kit.js';
import { solid, arcPath } from './_devices.js';
import { ink, move } from './_iot.js';

export default defineIcon({
  name: 'remote-config',
  zh: '远程配置',
  category: 'devices',
  tags: ['remote settings', 'device settings', 'parameters', 'configuration push', '参数配置'],
  // Two sliders under a wireless signal; on hover the knobs slide to new places.
  svg: (u) => `${ink(arcPath(15.5, 11.4, 9.8, -46, 46), 'w2')}
      ${ink(arcPath(15.5, 11.4, 5.2, -46, 46), 'w1')}
      ${ink('M4.4 14H26.6M4.4 21.4H26.6', '', 2.2, SOFTS)}
      <g data-n="a">${solid(u, circ(10.4, 14, 2.9), u.upS)}</g><g data-n="b">${solid(u, circ(20.6, 21.4, 2.9), u.upS)}</g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    move(E.a, 9 * p.o);
    move(E.b, -9 * p.o);
  }
});
