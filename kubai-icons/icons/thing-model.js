import { defineIcon, KR, rr, at, scaleAt } from '../packages/core/src/kit.js';
import { solid } from './_devices.js';
import { move, braces } from './_iot.js';

export default defineIcon({
  name: 'thing-model',
  zh: '物模型',
  category: 'development',
  tags: ['device schema', 'data model', 'properties', 'definition', '功能定义'],
  fit: [0.96],
  // A thing between curly braces, described as data; on hover the braces open round it.
  svg: (u) => `${braces()}
      <g data-n="t">${solid(u, rr(11, 8, 9, 9, KR), u.upS)}</g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    move(E.l, -1.2 * p.o);
    move(E.r, 1.2 * p.o);
    at(E.t, { transform: scaleAt(1 + 0.18 * p.o, 15.5, 12.5) });
  }
});
