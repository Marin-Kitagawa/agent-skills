import { defineIcon, OL, rp, at } from '../packages/core/src/kit.js';
import { ink } from './_iot.js';

// The peak with its tip at y = a, and the part of it above the limit.
function peak(a) {
  const w = 9.6 * (9.8 - a) / (23 - a);
  return { all: rp([[15.5, a], [25.1, 23], [5.9, 23]], [2.2, 1.8, 1.8]), cap: rp([[15.5, a], [15.5 + w, 9.8], [15.5 - w, 9.8]], [2.2, 0.4, 0.4]) };
}

export default defineIcon({
  name: 'threshold',
  zh: '阈值',
  category: 'charts',
  tags: ['limit', 'alert level', 'trigger value', 'upper bound', '告警阈值'],
  // A peak that rises past a limit line, its top in front; on hover it climbs further over the limit.
  svg: (u) => `${ink('M3.4 9.8H8.4M22.6 9.8H27.6')}
      <g filter="${u.sh}"><g filter="${u.hi}"><path data-n="b" fill="${u.loS}"/></g></g><path data-n="bo" ${OL}/><g filter="${u.hi}"><path data-n="t" fill="${u.upS}"/></g><path data-n="to" ${OL}/>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const { all, cap } = peak(2 - 2.6 * p.o);
    at(E.b, { d: all });
    at(E.bo, { d: all });
    at(E.t, { d: cap });
    at(E.to, { d: cap });
  }
});
