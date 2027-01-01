import { defineIcon, f, at } from '../packages/core/src/kit.js';
import { ink, chip } from './_iot.js';

export default defineIcon({
  name: 'firmware',
  zh: '固件',
  category: 'devices',
  tags: ['embedded software', 'rom', 'chip code', 'binary', '嵌入式软件'],
  // A chip with two lines of code on it; on hover the second line is written out.
  svg: (u) => `${chip(u)}
      ${ink('M11 10.4H20')}
      ${ink('M11 14.6H14', 'c')}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.c, { d: `M11 14.6H${f(14 + 6 * p.o)}` });
  }
});
