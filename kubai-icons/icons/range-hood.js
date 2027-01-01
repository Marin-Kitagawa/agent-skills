import { defineIcon, R, rp, at } from '../packages/core/src/kit.js';
import { back, front } from './_w2-devices.js';
import { blink, ink, move } from './_iot.js';

export default defineIcon({
  name: 'range-hood',
  zh: '油烟机',
  category: 'kitchen',
  tags: ['cooker hood', 'extractor hood', 'kitchen exhaust', 'ventilation', '抽油烟机'],
  // A cooker hood with smoke under it; on hover its light comes on and the smoke is drawn up.
  svg: (u) => `${ink('M11 23.6C9.4 21.8 12.6 20.4 11 18.6', 'a')}
      ${ink('M20 23.6C18.4 21.8 21.6 20.4 20 18.6', 'b')}
      ${back(u, rp([[10.4, 0.6], [20.6, 0.6], [20.6, 5.4], [28, 11], [28, 16], [3, 16], [3, 11], [10.4, 5.4]], [1.6, 1.6, 1.2, 1.6, 1.8, 1.8, 1.6, 1.2]))}
      ${front(u, rp(R(3, 10.6, 25, 5.4), [1.4, 1.4, 1.8, 1.8]))}
      ${ink('M12.4 13.3H18.6')}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    move(E.a, 0, -1.5 * p.o);
    move(E.b, 0, -1.5 * p.o);
    at(E.a, { opacity: blink(p.o, 0, 0.6) });
    at(E.b, { opacity: blink(p.o, 0.3, 0.9) });
  }
});
