import { defineIcon, f, WHITE, rp, rr, circ, at } from '../packages/core/src/kit.js';
import { solid, arcPath } from './_devices.js';
import { ink, spot } from './_iot.js';

export default defineIcon({
  name: 'device-restart',
  zh: '设备重启',
  category: 'devices',
  tags: ['reboot', 'reboot device', 'power cycle', 'restart device', '重新启动'],
  // A device in a turning arrow; on hover the arrow goes once round it.
  svg: (u) => `<g data-n="r">${ink(arcPath(15.5, 13, 9.6, 72, 385), '', 2.8)}
      ${spot(rp([[20.49, 0.87], [23.91, 6.33], [17.53, 7.22]], 0.8))}</g>${solid(u, rr(10.7, 9.4, 9.6, 7.6, 2), u.loS)}
      ${spot(circ(15.5, 13.2, 1.4), '', WHITE)}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.r, { transform: `rotate(${f(360 * p.o)} 15.5 13)` });
  }
});
