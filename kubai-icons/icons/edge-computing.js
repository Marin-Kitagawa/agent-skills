import { defineIcon, KR, f, WHITE, rr, circ, cloud, at } from '../packages/core/src/kit.js';
import { solid } from './_devices.js';
import { back } from './_w2-devices.js';
import { spot, lit } from './_iot.js';

const CLOUD = cloud([8.6, 12.6, 5.4], [14.4, 8.6, 7], [21.2, 12.4, 5.6]), NODE = rr(16.8, 12.8, 11, 11, KR);

export default defineIcon({
  name: 'edge-computing',
  zh: '边缘计算',
  category: 'development',
  tags: ['edge node', 'edge gateway', 'local compute', 'fog computing', '边缘节点'],
  // A cloud with a computing node at its edge; on hover the node lights up.
  svg: (u) => `${back(u, CLOUD)}
      ${solid(u, NODE, u.upS)}
      ${lit(u, 'on', NODE)}
      ${spot(circ(22.3, 18.3, 1.9), '', WHITE)}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.on, { opacity: f(p.o) });
  }
});
