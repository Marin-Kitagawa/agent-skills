import { defineIcon, KR, WHITE, WHITES, rp, circ, at } from '../packages/core/src/kit.js';
import { back } from './_w2-devices.js';
import { blink, ink, spot } from './_iot.js';

export default defineIcon({
  name: 'message-topic',
  zh: '消息主题',
  category: 'communication',
  tags: ['mqtt topic', 'topic filter', 'channel', 'subscribe', '订阅主题'],
  // A speech bubble with two levels parted by a slash; on hover the levels light in turn.
  svg: (u) => `${back(u, rp([[4, 1.4], [27, 1.4], [27, 18.6], [13.4, 18.6], [8.6, 23.4], [8.6, 18.6], [4, 18.6]], [KR, KR, KR, 0.5, 0.6, 0.5, KR]))}
      ${spot(circ(9.6, 10, 1.9), 'a', WHITE)}
      <g data-n="s">${ink('M13.8 13.4L17.2 6.6', '', 2.2, WHITES)}</g>${spot(circ(21.4, 10, 1.9), 'b', WHITE)}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.a, { d: circ(9.6, 10, 1.9 + 0.9 * p.o) });
    at(E.b, { d: circ(21.4, 10, 1.9 + 0.9 * p.o) });
    at(E.s, { opacity: blink(p.o, 0.2, 0.8) });
  }
});
