import { defineIcon, f, rr, at } from '../packages/core/src/kit.js';
import { solid, span } from './_devices.js';
import { ink, lit } from './_iot.js';

const X = [3, 12.3, 21.6], BOX = (x) => rr(x, 9.3, 6.4, 6.4, 1.8);

export default defineIcon({
  name: 'message-queue',
  zh: '消息队列',
  category: 'communication',
  tags: ['mq', 'kafka', 'queue', 'buffer', '消息缓冲'],
  // Three messages waiting in a lane; on hover they light up one after another.
  svg: (u) => `${ink('M4 3.2H27M4 21.8H27')}
      ${X.map((x, i) => solid(u, BOX(x), i === 2 ? u.upS : u.loS) + lit(u, 'm' + i, BOX(x))).join('')}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    [2, 1, 0].forEach((k, i) => at(E['m' + k], { opacity: f(span(p.o, i * 0.25, i * 0.25 + 0.45)) }));
  }
});
