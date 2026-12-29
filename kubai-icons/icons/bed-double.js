import { defineIcon, KR, f, R, rp, rr, at, wave, clamp01 } from '../packages/core/src/kit.js';
import { back, front } from './_b1-home.js';

const PILLOWS = [8, 16.8], BASE = 13;

export default defineIcon({
  name: 'bed-double',
  zh: '双人床',
  category: 'home',
  tags: ['double bed', 'bedroom', 'hotel', 'room', 'sleep', 'couple', '大床', '卧室'],
  fit: [1.03],
  variants: ['plus', 'check', 'clock'],
  // A double bed seen from its foot; on hover both pillows are plumped: pressed flat, then
  // puffed up fuller than before.
  svg: (u) => {
    const legs = rp(R(6.2, 17, 2.8, 4.6), [0, 0, 1, 1]) + rp(R(22, 17, 2.8, 4.6), [0, 0, 1, 1]);
    return `${back(u, legs)}
      ${back(u, rp(R(5.6, 3.6, 19.8, 11.4), [3, 3, 0, 0]))}
      ${PILLOWS.map((_, i) => `<path data-n="p${i}" fill="#fff"/>`).join('')}
      ${front(u, rr(4, BASE, 23, 6, KR))}`;
  },
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    // Pressed down first, then puffed up; the plumping ends at rest speed.
    const g = wave(p.o, (t) => {
      const press = Math.sin(Math.PI * Math.min(t / 0.4, 1));
      const s = clamp01((t - 0.3) / 0.7);
      return -0.9 * press + 1.5 * s * s * (3 - 2 * s);
    });
    const h = 3.8 + g, r = 1.2 + 0.6 * clamp01(g / 1.5);
    PILLOWS.forEach((x, i) => at(E[`p${i}`], { d: rr(x, BASE - h, 6.2, h, r) }));
  }
});
