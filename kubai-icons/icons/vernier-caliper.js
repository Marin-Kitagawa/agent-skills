import { defineIcon, f, rr, rp, WHITES } from '../packages/core/src/kit.js';
import { rig, pose } from './_tools-dev.js';

const BODY = rp(
  [[4, 4.8], [27, 4.8], [27, 10], [7, 10], [7, 21.7], [5.2, 21.7], [4, 13.4]],
  [2, 1.6, 1.6, 0.8, 0.4, 1.3, 1]
);
const SLIDER = rp(
  [[17.2, 3.3], [24, 3.3], [24, 11.5], [20.6, 11.5], [20.6, 13.4], [19.2, 21.7], [17.2, 21.7]],
  [1.6, 1.6, 1.6, 0.8, 1, 1.3, 0.4]
);
const WINDOW = rr(19.2, 5.7, 2.8, 3.4, 1.2);
const TICKS = [7.2, 10.8, 14.4].map((x) => `M${x} 4.4V7`).join('');

export default defineIcon({
  name: 'vernier-caliper',
  zh: '游标卡尺',
  category: 'tools',
  tags: ['caliper', 'vernier', 'measure', 'precision', 'gauge', 'length', 'scale', '游标', '卡尺', '测量', '精密'],
  by: 'xiaokunshi5-lang',
  // A vernier caliper with a fixed left jaw and three ruler ticks; on hover the sliding
  // vernier block and movable jaw close left across the scale while keeping a clear gap.
  svg: (u) => `<g filter="${u.sh}"><g filter="${u.hi}"><path d="${BODY}" fill="${u.loS}"/></g></g>`
    + `<path d="${BODY}" class="ol" data-t="stroke:#5393FF"/>`
    + `<clipPath id="${u.id('r')}"><path d="${BODY}"/></clipPath>`
    + `<path d="${TICKS}" clip-path="url(#${u.id('r')})" fill="none" stroke-width="1.6" stroke-linecap="round" ${WHITES}/>`
    + rig(u, 's', [
      { d: SLIDER, fill: u.upS },
      `<path d="${WINDOW}" fill="#fff"/>`
    ]),
  target: (h) => ({ x: h ? -6.2 : 0 }),
  draw(p, E) { pose(E, 's', 2, `translate(${f(p.x)} 0)`); }
});
