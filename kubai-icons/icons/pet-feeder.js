import { defineIcon, KR, f, DEEP, WHITE, R, rp, rr, circ, wave, at } from '../packages/core/src/kit.js';
import { back, front } from './_w2-devices.js';
import { span } from './_devices.js';

const PAW = circ(15.5, 9.2, 2.2) + circ(11.4, 6.6, 1.3) + circ(15.5, 4.7, 1.3) + circ(19.6, 6.6, 1.3);

export default defineIcon({
  name: 'pet-feeder',
  zh: '自动喂食器',
  category: 'home',
  tags: ['automatic feeder', 'cat feeder', 'dog feeder', 'pet food', 'smart feeder', '宠物喂食'],
  variants: ['plus', 'check', 'x', 'alert', 'clock'],
  // An automatic feeder: a food bin with a paw print, a chute under it and a bowl; on hover
  // two pieces of food drop from the chute into the bowl.
  svg: (u) => `<path data-n="f0" d="${circ(13.3, 14, 1.5)}" ${DEEP}/>
      <path data-n="f1" d="${circ(17.7, 14, 1.5)}" ${DEEP}/>
      <path d="${rr(11, 11.4, 9, 4, 1.2)}" ${DEEP}/>
      ${back(u, rr(7, 1, 17, 12.6, KR + 1))}
      <path d="${PAW}" ${WHITE}/>
      ${front(u, rp(R(5, 18.8, 21, 5.2), [1.2, 1.2, 3.8, 3.8]))}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    // Each piece starts inside the chute and ends behind the bowl, so rest and end look alike.
    [0, 1].forEach((i) => {
      const t = wave(p.o, (v) => span(v, i * 0.25, 0.75 + i * 0.25));
      at(E[`f${i}`], { transform: `translate(0 ${f(7 * t * t)})` });
    });
  }
});
