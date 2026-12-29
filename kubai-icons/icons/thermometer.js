import { defineIcon, f, OL, rr, at } from '../packages/core/src/kit.js';

const GLASS = 'M11.5 4.8A4 4 0 0 1 19.5 4.8V14.6A5.8 5.8 0 1 1 11.5 14.6Z';

export default defineIcon({
  name: 'thermometer',
  zh: '温度计',
  category: 'weather',
  tags: ['temperature', 'heat', 'climate', 'fever', '温度'],
  fit: [1.07, 0, -0.5],
  variants: ['plus', 'minus', 'alert'],
  badgeAt: [23.2, 15.6],
  // A glass thermometer; on hover the mercury swells in the bulb and rises right up the tube.
  svg: (u) => `<g filter="${u.sh}"><g filter="${u.hi}"><path d="${GLASS}" fill="${u.upS}"/></g></g><path d="${GLASS}" ${OL}/>
    <path data-n="hg" fill="${u.pure('#4389FF')}"/>`,
  target: (h) => ({ lvl: h ? 3.2 : 10.4, r: h ? 4 : 3.2 }),
  draw(p, E) {
    // The bulb's mercury, drawn clockwise so it merges with the column.
    const r = f(p.r), bulb = `M${f(15.5 - p.r)} 18.8A${r} ${r} 0 1 1 ${f(15.5 + p.r)} 18.8A${r} ${r} 0 1 1 ${f(15.5 - p.r)} 18.8Z`;
    at(E.hg, { d: rr(14, p.lvl, 3, 18.8 - p.lvl, 1.5) + bulb });
  }
});
