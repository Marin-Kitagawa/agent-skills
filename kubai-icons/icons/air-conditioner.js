import { defineIcon, KR, CR, f, OL, DEEP, DEEPS, R, rp, rr, at, clamp01 } from '../packages/core/src/kit.js';
import { back } from './_b1-home.js';

// The three streams of air leave the vent at these x positions and lean outward this much.
const STREAMS = [[10.6, -1.4], [15.5, 0], [20.4, 1.4]];
const ease = (t) => t * t * (3 - 2 * t);

export default defineIcon({
  name: 'air-conditioner',
  zh: '空调',
  category: 'home',
  tags: ['air conditioning', 'ac', 'cooling', 'climate', 'wall unit', '冷气', '制冷'],
  fit: [1.05, 0, 1.3],
  variants: ['cog', 'clock', 'check'],
  off: true,
  // A wall-mounted air conditioner; on hover cold air blows from its vent, one stream after another.
  svg: (u) => {
    const body = rr(4, 3.4, 23, 11.6, KR);
    const panel = rp(R(4, 3.4, 23, 6.8), [KR, KR, 0, 0]);
    return `${back(u, body)}
      <g filter="${u.hi}"><path d="${panel}" fill="${u.upS}"/></g><path d="${panel}" ${OL}/>
      <circle cx="23.4" cy="6.8" r="1.2" ${DEEP}/>
      <path d="${rp(R(7.4, 12.4, 16.2, 2.6), [CR, CR, 0, 0])}" fill="#fff"/>
      ${STREAMS.map((_, i) => `<path data-n="a${i}" fill="none" stroke-width="2.2" stroke-linecap="round" ${DEEPS}/>`).join('')}`;
  },
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    STREAMS.forEach(([x, lean], i) => {
      // Each stream starts a little after the one before and grows down and out from the vent.
      const s = ease(clamp01((p.o - 0.14 * i) / 0.72)), len = 2.2 + 2.8 * s, y0 = 18.2;
      const k = len / 5;
      at(E[`a${i}`], { d: `M${f(x)} ${f(y0)}L${f(x + lean * k)} ${f(y0 + len)}` });
    });
  }
});
