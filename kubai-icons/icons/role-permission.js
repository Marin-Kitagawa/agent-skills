import { defineIcon, f, R, rp, circ, at } from '../packages/core/src/kit.js';
import { solid } from './_devices.js';
import { back } from './_w2-devices.js';
import { ink } from './_iot.js';

export default defineIcon({
  name: 'role-permission',
  zh: '角色权限',
  category: 'people',
  tags: ['access control', 'user permission', 'role based access', 'authorize user', '权限管理'],
  // A person with a key beside them; on hover the key turns.
  svg: (u) => `${back(u, rp(R(3, 12.2, 14.8, 11.8), [7, 7, 1.8, 1.8]))}
      ${solid(u, circ(10.4, 5.6, 4.8), u.upS)}
      <g data-n="k">${ink(circ(23.6, 10.6, 3.2) + 'M23.6 13.8V22.6H20.4', '', 2.6)}</g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.k, { transform: `rotate(${f(-16 * p.o)} 23.6 10.6)` });
  }
});
