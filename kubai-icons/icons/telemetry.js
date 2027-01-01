import { defineIcon, at } from '../packages/core/src/kit.js';
import { blink, pointer, move, flat } from './_iot.js';

export default defineIcon({
  name: 'telemetry',
  zh: '数据上报',
  category: 'devices',
  tags: ['report data', 'uplink', 'device data', 'upload', '上行数据'],
  // A device with an arrow rising from it; on hover the arrow goes up and the lights blink.
  svg: (u) => `${pointer('up', 15.5, 11, 15.5, 1.8)}
      ${flat(u, 13.8)}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    move(E.up, 0, -1.6 * p.o);
    at(E.a, { opacity: blink(p.o, 0, 0.5) });
    at(E.b, { opacity: blink(p.o, 0.3, 0.9) });
  }
});
