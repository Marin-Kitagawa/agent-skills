import { defineIcon, f, circ, at } from '../packages/core/src/kit.js';
import { solid, span } from './_devices.js';
import { ink, lit } from './_iot.js';

const NODES = [[6.6, 4.4], [24.4, 4.4], [24.4, 20.6], [6.6, 20.6]];

export default defineIcon({
  name: 'mesh-network',
  zh: 'Mesh 组网',
  category: 'devices',
  tags: ['mesh', 'mesh wifi', 'self healing network', 'node network', '自组网'],
  // Four nodes joined to one another; on hover they join the net in turn.
  svg: (u) => `${ink('M6.6 4.4H24.4V20.6H6.6ZM6.6 4.4L24.4 20.6', '', 2.4)}
      ${NODES.map(([x, y], i) => solid(u, circ(x, y, 3.8), i % 2 ? u.upS : u.loS) + lit(u, 'm' + i, circ(x, y, 3.8))).join('')}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    NODES.forEach((_, i) => at(E['m' + i], { opacity: f(span(p.o, i * 0.2, i * 0.2 + 0.4)) }));
  }
});
