import { defineIcon, f, at, bump, clamp01, scaleAt } from '../packages/core/src/kit.js';
import { DISC, back, MARK } from './_interface.js';

export default defineIcon({
  name: 'circle-minus',
  zh: '移除',
  category: 'interface',
  tags: ['remove', 'subtract', 'minus', 'delete', '减少'],
  // A round remove button; on hover the disc presses in a little and the level bar draws in
  // from both ends and back out.
  svg: (u) => `<g data-n="d">${back(u, DISC)}</g><path data-n="m" d="M10.3 12.5H20.7" ${MARK}/>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const b = bump(clamp01(p.o)), a = 5.2 * (1 - 0.4 * b);
    at(E.d, { transform: scaleAt(f(1 - 0.06 * b), 15.5, 12.5) });
    at(E.m, { d: `M${f(15.5 - a)} 12.5H${f(15.5 + a)}` });
  }
});
