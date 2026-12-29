import { defineIcon, KR, f, OL, DEEPS, R, rp, rr, at } from '../packages/core/src/kit.js';
import { back } from './_b1-home.js';

const FINS = [7.3, 11.4, 15.5, 19.6], WISPS = [10.4, 15.5, 20.6];
// A wisp of heat rising from (x, y): one S-bend, len tall, swaying amp to the side.
const wisp = (x, y, len, amp) => `M${f(x)} ${f(y)}Q${f(x - amp)} ${f(y - len / 4)} ${f(x)} ${f(y - len / 2)}T${f(x)} ${f(y - len)}`;

export default defineIcon({
  name: 'heater',
  zh: '取暖器',
  category: 'home',
  tags: ['radiator', 'space heater', 'oil heater', 'heating', 'warm', 'warmth', '暖气', '电暖器', '供暖'],
  fit: [1.05, 0, -1],
  variants: ['cog', 'clock', 'check'],
  off: true,
  // An oil-filled radiator on two feet; on hover its fins warm up and the heat above it rises
  // and shimmers.
  svg: (u) => {
    const feet = rp(R(8.2, 19, 2.4, 4.6), [0, 0, 1, 1]) + rp(R(20.4, 19, 2.4, 4.6), [0, 0, 1, 1]);
    const fins = FINS.map((x, i) => {
      const d = rr(x, 10, 4.1, 9, 1.6);
      return `<g filter="${u.hi}"><path d="${d}" fill="${u.upS}"/></g><path data-n="g${i}" d="${d}" fill="#fff"/><path d="${d}" ${OL}/>`;
    }).join('');
    return `${back(u, feet)}${back(u, rr(5, 7.6, 21, 13.8, KR))}${fins}
      ${WISPS.map((_, i) => `<path data-n="w${i}" fill="none" stroke-width="1.6" stroke-linecap="round" ${DEEPS}/>`).join('')}`;
  },
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    FINS.forEach((_, i) => at(E[`g${i}`], { opacity: f(0.6 * p.o) }));
    // The wisps grow taller and their bend swings to the other side.
    WISPS.forEach((x, i) => at(E[`w${i}`], { d: wisp(x, 5.4, 3 + 1.6 * p.o, 1.3 * Math.cos(Math.PI * p.o)) }));
  }
});
