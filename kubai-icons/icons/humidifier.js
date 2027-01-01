import { defineIcon, f, DEEP, DEEPS, R, rp, rr, wave, clamp01, at } from '../packages/core/src/kit.js';
import { back, front } from './_w2-devices.js';

const mist = (x, y, b) => `M${x} ${f(y)}Q${f(x - b)} ${f(y - 1.6)} ${x} ${f(y - 3.2)}T${x} ${f(y - 6.4)}`;

export default defineIcon({
  name: 'humidifier',
  zh: '加湿器',
  category: 'home',
  tags: ['mist', 'diffuser', 'aroma', 'humidity', 'moisture', '香薰机'],
  fit: [1.04],
  variants: ['check', 'x', 'alert', 'cog'],
  off: true,
  // A humidifier with a water tank and mist rising from its top; on hover the mist sways and rises.
  svg: (u) => `<path data-n="m0" fill="none" stroke-width="2.2" stroke-linecap="round" ${DEEPS}/>
      <path data-n="m1" fill="none" stroke-width="2.2" stroke-linecap="round" ${DEEPS}/>
      ${back(u, rr(7, 10, 17, 14, 3.4))}
      ${front(u, rp(R(7, 14.4, 17, 9.6), [1.8, 1.8, 3.4, 3.4]))}
      <path d="M15.5 16.2C16.6 17.6 17.7 18.8 17.7 20A2.2 2.2 0 0 1 13.3 20C13.3 18.8 14.4 17.6 15.5 16.2Z" ${DEEP}/>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    [12, 19].forEach((x, i) => {
      const s = wave(p.o, (t) => Math.sin(2 * Math.PI * t * t * (3 - 2 * t)));
      at(E[`m${i}`], { d: mist(x, 7.4 - 0.6 * Math.abs(s), 1.9 - 3.2 * clamp01(p.o)), opacity: f(1 - 0.4 * Math.abs(s)) });
    });
  }
});
