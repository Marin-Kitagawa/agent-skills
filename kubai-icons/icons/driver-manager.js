import { defineIcon, f, OL, WHITE, rr, circ, gear, at, scaleAt } from '../packages/core/src/kit.js';
import { spot } from './_iot.js';

const GEAR = gear(8, 11.6, 9.4);

export default defineIcon({
  name: 'driver-manager',
  zh: '驱动管理',
  category: 'development',
  tags: ['device driver', 'driver settings', 'driver update', 'hardware driver', '驱动程序'],
  // A gear turning round a device; on hover it turns by a tooth.
  svg: (u) => `<g filter="${u.sh}"><g filter="${u.hi}"><g data-n="g"><path d="${GEAR}" fill="${u.loS}"/></g></g></g><g data-n="go"><path d="${GEAR}" ${OL}/></g><path d="${circ(15.5, 12.5, 6)}" ${WHITE}/><g data-n="c">${spot(rr(12.7, 9.7, 5.6, 5.6, 1.4))}</g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.g, { transform: `rotate(${f(45 * p.o)} 15.5 12.5)` });
    at(E.go, { transform: `rotate(${f(45 * p.o)} 15.5 12.5)` });
    at(E.c, { transform: scaleAt(1 + 0.14 * p.o, 15.5, 12.5) });
  }
});
