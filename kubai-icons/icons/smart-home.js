import { defineIcon, KR, rp, rr } from '../packages/core/src/kit.js';
import { back, front } from './_w2-devices.js';
import { signal, signalOut } from './_iot.js';

export default defineIcon({
  name: 'smart-home',
  zh: '智能家居',
  category: 'home',
  tags: ['home automation', 'connected home', 'iot', 'house', 'wifi', '全屋智能'],
  fit: [1.04],
  variants: ['plus', 'check', 'alert', 'lock', 'cog'],
  off: true,
  // home's house with a wireless signal in it; on hover the signal lights up from the inside out.
  svg: (u) => `${back(u, rr(6.4, 9, 18.2, 14.6, KR))}
      ${front(u, rp([[3.6, 11], [15.5, 0.8], [27.4, 11]], [1.4, 2.2, 1.4]))}
      ${signal(15.5, 20.2)}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    signalOut(p.o, E);
  }
});
