import { defineIcon } from '../packages/core/src/kit.js';
import { pointer, move, chip } from './_iot.js';

export default defineIcon({
  name: 'firmware-update',
  zh: '固件升级',
  category: 'devices',
  tags: ['ota', 'firmware upgrade', 'flash', 'update device', 'OTA 升级'],
  // firmware's chip with an arrow pointing up; on hover the arrow rises.
  svg: (u) => `${chip(u)}
      ${pointer('up', 15.5, 16.4, 15.5, 8.4)}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    move(E.up, 0, -1.6 * p.o);
  }
});
