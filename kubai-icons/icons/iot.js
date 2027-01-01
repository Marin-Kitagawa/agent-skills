import { defineIcon, f, circ, at } from '../packages/core/src/kit.js';
import { solid } from './_devices.js';
import { signal, signalOut } from './_iot.js';

const C = [15.5, 12.5], RING = 9.9;

export default defineIcon({
  name: 'iot',
  zh: '物联网',
  category: 'devices',
  tags: ['internet of things', 'connected devices', 'smart devices', 'sensor network', 'm2m', '万物互联'],
  fit: [1.05],
  variants: ['plus', 'check', 'x', 'alert', 'cog'],
  // Four things round the edge of one disc with a wireless signal in it; on hover the ring turns
  // a quarter, so each thing takes the next one's place, and the signal goes out from the middle.
  svg: (u) => `${solid(u, circ(C[0], C[1], RING), u.loS)}
      ${signal(C[0], 17.6, { dot: 1.6, r: [4.1, 7.8], a: [45, 36], w: 2.2 })}
      ${[0, 1, 2, 3].map((i) => `<g data-n="n${i}">${solid(u, circ(0, 0, 2.7), u.upS, { sh: false })}</g>`).join('')}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    [0, 1, 2, 3].forEach((i) => {
      const a = (-135 + 90 * (i + p.o)) * Math.PI / 180;
      at(E['n' + i], { transform: `translate(${f(C[0] + RING * Math.cos(a))} ${f(C[1] + RING * Math.sin(a))})` });
    });
    signalOut(p.o, E);
  }
});
