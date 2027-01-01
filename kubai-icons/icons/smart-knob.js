import { defineIcon, f, circ, at } from '../packages/core/src/kit.js';
import { solid, arcPath } from './_devices.js';
import { front } from './_w2-devices.js';
import { ink } from './_iot.js';

export default defineIcon({
  name: 'smart-knob',
  zh: '旋钮开关',
  category: 'home',
  tags: ['rotary switch', 'dimmer', 'dial', 'knob switch', '旋钮'],
  // A knob inside an arc of scale; on hover it turns.
  svg: (u) => `${ink(arcPath(15.5, 13.4, 11.4, -128, 128))}
      ${solid(u, circ(15.5, 13.4, 7.8), u.loS)}
      ${front(u, circ(15.5, 13.4, 5.4))}
      <g data-n="m">${ink('M15.5 12.6V9.8')}</g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.m, { transform: `rotate(${f(80 * p.o)} 15.5 13.4)` });
  }
});
