import { defineIcon } from '../packages/core/src/kit.js';
import { pointer, move, braces } from './_iot.js';

export default defineIcon({
  name: 'api-gateway',
  zh: 'API 网关',
  category: 'development',
  tags: ['api management', 'gateway', 'interface', 'routing', '接口网关'],
  fit: [0.98],
  // An arrow passing between curly braces; on hover it moves through.
  svg: (u) => `${braces()}
      ${pointer('go', 10.4, 12.5, 19.6, 12.5)}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    move(E.go, 2 * p.o);
    move(E.l, -0.8 * p.o);
    move(E.r, 0.8 * p.o);
  }
});
