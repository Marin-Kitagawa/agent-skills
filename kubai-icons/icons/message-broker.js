import { defineIcon, KR, WHITE, rr, circ, at } from '../packages/core/src/kit.js';
import { back } from './_w2-devices.js';
import { blink, spot, pointer, move } from './_iot.js';

const LEFT = pointer('la', 16.5, 20.4, 5, 20.4), RIGHT = pointer('ra', 14.5, 20.4, 26, 20.4);

export default defineIcon({
  name: 'message-broker',
  zh: '消息代理',
  category: 'communication',
  tags: ['mqtt broker', 'message bus', 'relay', 'pub sub', '消息中间件'],
  // A message above an arrow that goes both ways; on hover the arrow stretches and the dots light in turn.
  svg: (u) => `${back(u, rr(4, 1.4, 23, 13, KR))}
      ${[10, 15.5, 21].map((x, i) => spot(circ(x, 7.9, 1.6), 'd' + i, WHITE)).join('')}
      <g data-n="l">${LEFT}</g><g data-n="r">${RIGHT}</g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    move(E.l, -1.4 * p.o);
    move(E.r, 1.4 * p.o);
    [0, 1, 2].forEach((i) => at(E['d' + i], { opacity: blink(p.o, i * 0.2, i * 0.2 + 0.5) }));
  }
});
