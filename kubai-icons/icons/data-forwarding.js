import { defineIcon } from '../packages/core/src/kit.js';
import { back, front } from './_w2-devices.js';
import { pointer, move } from './_iot.js';

const CAN = 'M3 5.4A6.9 3.4 0 0 1 16.8 5.4V19.6A6.9 3.4 0 0 1 3 19.6Z', TOP = 'M3 5.4A6.9 3.4 0 1 1 16.8 5.4A6.9 3.4 0 1 1 3 5.4Z';

export default defineIcon({
  name: 'data-forwarding',
  zh: '数据流转',
  category: 'development',
  tags: ['data routing', 'forward data', 'data flow', 'export stream', '数据转发'],
  fit: [1, 0.4, 0],
  // A database with an arrow flowing out of it; on hover the arrow moves on.
  svg: (u) => `${back(u, CAN)}
      ${front(u, TOP)}
      ${pointer('go', 19.6, 12.5, 27.4, 12.5)}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    move(E.go, 1.7 * p.o);
  }
});
