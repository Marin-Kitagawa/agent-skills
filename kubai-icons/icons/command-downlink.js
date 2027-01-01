import { defineIcon, at } from '../packages/core/src/kit.js';
import { blink, pointer, move, flat } from './_iot.js';

export default defineIcon({
  name: 'command-downlink',
  zh: '指令下发',
  category: 'devices',
  tags: ['send command', 'downlink', 'control device', 'remote command', '下行指令'],
  // A device with an arrow coming down to it; on hover the arrow drops and the lights blink.
  svg: (u) => `${pointer('down', 15.5, 0.8, 15.5, 10)}
      ${flat(u, 13.8)}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    move(E.down, 0, 1.7 * p.o);
    at(E.a, { opacity: blink(p.o, 0.2, 0.7) });
    at(E.b, { opacity: blink(p.o, 0.5, 1) });
  }
});
