import { defineIcon, KR, f, DEEPS, rr, circ, wave, at } from '../packages/core/src/kit.js';
import { back } from './_w2-devices.js';

const AIR = ['M9.8 9.2H17.6A1.6 1.6 0 1 0 16 7.6', 'M9.8 12.2H19.4A1.5 1.5 0 1 1 17.9 13.7'];

export default defineIcon({
  name: 'air-quality-monitor',
  zh: '空气检测仪',
  category: 'home',
  tags: ['air quality', 'aqi', 'pm2.5', 'co2 monitor', 'air sensor', '空气质量'],
  variants: ['check', 'x', 'alert', 'cog'],
  // An air monitor whose screen shows the air moving, over a row of level lights; on hover the
  // air blows across the screen.
  svg: (u) => `${back(u, rr(5.2, 1.8, 20.6, 21.4, KR))}
      <path d="${rr(7.4, 4, 16.2, 13.4, 1.4)}" fill="#fff"/>
      ${AIR.map((d, i) => `<path data-n="a${i}" d="${d}" pathLength="100" fill="none" stroke-width="1.6" stroke-linecap="round" ${DEEPS}/>`).join('')}
      <path d="${circ(10.7, 20.3, 1.2) + circ(15.5, 20.3, 1.2) + circ(20.3, 20.3, 1.2)}" fill="#fff" data-w="fill"/>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    // Each stream runs off its curled end while the next one follows it in from the left.
    AIR.forEach((_, i) => {
      const k = wave(p.o, (t) => { const v = Math.max(0, Math.min(1, (t - i * 0.15) / 0.8)); return v * v * (3 - 2 * v); });
      at(E[`a${i}`], { 'stroke-dasharray': '100 60', 'stroke-dashoffset': f(-160 * k) });
    });
  }
});
