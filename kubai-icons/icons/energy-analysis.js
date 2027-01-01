import { defineIcon, OL, rr, at } from '../packages/core/src/kit.js';
import { bolt } from './_w2-devices.js';
import { spot } from './_iot.js';

const H = [[4.6, 8.4], [7, 5], [12, 15], [21.4, 17.4]];

export default defineIcon({
  name: 'energy-analysis',
  zh: '能耗分析',
  category: 'charts',
  tags: ['energy consumption', 'power usage', 'electricity report', 'energy management', '用电分析'],
  // Four rising bars and a bolt above the low ones; on hover the bars change height.
  svg: (u) => `${H.map((_, i) => `<g filter="${u.sh}"><g filter="${u.hi}"><path data-n="b${i}" fill="${i === 3 ? u.upS : u.loS}"/></g></g><path data-n="o${i}" ${OL}/>`).join('')}
      ${spot(bolt(5.2, 0.8, 1.75))}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    H.forEach(([a, b], i) => { const h = a + (b - a) * p.o, d = rr(4 + i * 6.4, 23.4 - h, 3.8, h, 1.3); at(E['b' + i], { d }); at(E['o' + i], { d }); });
  }
});
