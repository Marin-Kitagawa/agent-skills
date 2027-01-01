import { defineIcon, KR, f, WHITE, rr, circ, at } from '../packages/core/src/kit.js';
import { back } from './_w2-devices.js';
import { ink } from './_iot.js';

export default defineIcon({
  name: 'device-key',
  zh: '设备密钥',
  category: 'security',
  tags: ['device secret', 'credential', 'device certificate', 'authentication', '设备凭证'],
  // A device with a key on its face; on hover the key turns.
  svg: (u) => `${back(u, rr(3, 2.8, 25, 19.4, KR))}
      <path d="${rr(5.4, 5.2, 20.2, 14.6, 1.4)}" ${WHITE}/><g data-n="k">${ink(circ(11.2, 12.5, 2.5))}
      ${ink('M13.8 12.5H21.4V15.4')}</g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.k, { transform: `rotate(${f(-20 * p.o)} 11.2 12.5)` });
  }
});
