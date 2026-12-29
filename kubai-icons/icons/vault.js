import { defineIcon, f, OL, DEEP, rr, circ, at, clamp01 } from '../packages/core/src/kit.js';
import { cwCirc, polar } from './_security-time-health.js';

const C = [17, 12.5];
// Three spokes ending in round grips, a hub at the centre.
const GRIPS = [0, 120, 240].map((a) => polar(...C, 3.5, a));
const SPOKES = GRIPS.map(([x, y]) => `M${C[0]} ${C[1]}L${f(x)} ${f(y)}`).join('');

export default defineIcon({
  name: 'vault',
  zh: '金库',
  category: 'security',
  tags: ['bank vault', 'vault door', 'strongroom', 'secure storage', 'reserve', '金库门', '保险库'],
  fit: [1.03],
  variants: ['check', 'lock', 'x'],
  // A round bank-vault door on two hinges; on hover its handle wheel is turned a third of the way round.
  svg: (u) => {
    const hinges = rr(4, 5.4, 4.4, 3.4, 1) + rr(4, 16.2, 4.4, 3.4, 1), ring = cwCirc(...C, 10), face = circ(...C, 6.8);
    return `<g filter="${u.hi}"><path d="${hinges}" fill="${u.upS}"/></g><path d="${hinges}" ${OL}/>
      <g filter="${u.sh}"><g filter="${u.hi}"><path d="${ring}" fill="${u.loS}"/></g></g><path d="${ring}" ${OL}/>
      <g filter="${u.hi}"><path d="${face}" fill="${u.upS}"/></g><path d="${face}" ${OL}/>
      <g data-n="wh"><path d="${SPOKES}" fill="none" stroke-width="2.2" data-t="stroke:#2F6FE0"/>
        <path d="${GRIPS.map(([x, y]) => circ(x, y, 1.3)).join('')}${circ(...C, 1.8)}" ${DEEP}/></g>`;
  },
  target: (h) => ({ a: h ? 120 : 0 }),
  draw(p, E) { at(E.wh, { transform: `rotate(${f(p.a)} ${C[0]} ${C[1]})` }); }
});
