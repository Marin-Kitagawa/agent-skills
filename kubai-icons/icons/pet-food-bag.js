import { defineIcon, f, WHITE, DEEP, rr, circ, ellipse, at, clamp01, wave } from '../packages/core/src/kit.js';
import { layer } from './_science-edu-sports.js';

// A bag of pet food that fills out toward its foot, a sealed band across its top in front
// of it, and a paw print on its face.
const BAG = 'M9 5H22C23.4 9 24.6 14 24.6 19.6V20.8C24.6 22.4 23.4 23.6 21.8 23.6H9.2C7.6 23.6 6.4 22.4 6.4 20.8V19.6C6.4 14 7.6 9 9 5Z';
const SEAL = rr(8, 1.4, 15, 4.6, 1.6);
// The paw: a pad and three toes, each toe 2 clear of its neighbours and of the pad.
const PAW = ellipse(0, 1.6, 3.6, 2.8) + [[-4.4, -2.8], [0, -5], [4.4, -2.8]].map(([x, y]) => circ(x, y, 1.4)).join('');

const sm = (v) => { const c = Math.max(0, Math.min(1, v)); return c * c * (3 - 2 * c); };
// How far the bag is tipped, 0 to 1: over, held while it pours, and back upright.
const tip = (t) => (t < 0.6 ? sm(t / 0.3) : sm((1 - t) / 0.4));
// The bag tips about its bottom right corner and shifts left to keep within the canvas.
const PIVOT = [24.6, 23.6], TILT = 22, SHIFT = 2.6;
const place = ([x, y], k) => {
  const a = TILT * k * Math.PI / 180, dx = x - PIVOT[0], dy = y - PIVOT[1];
  return [PIVOT[0] + dx * Math.cos(a) - dy * Math.sin(a) - SHIFT * k, PIVOT[1] + dx * Math.sin(a) + dy * Math.cos(a)];
};
// A piece of kibble let go from the bag's top corner at time t0, falling for FALL.
const MOUTH = [22, 3.6], FALL = 0.34, DROPS = [0.28, 0.36, 0.44];
const kibble = (i, t) => {
  const t0 = DROPS[i], u = (t - t0) / FALL;
  if (u <= 0 || u >= 1) return [0, 0, 0];
  const [x, y] = place(MOUTH, tip(t0));
  return [x + 1.2 * u, y + 2 + 15 * u * u, Math.min(1, u * 6, (1 - u) * 4)];
};

export default defineIcon({
  name: 'pet-food-bag',
  zh: '宠物粮袋',
  category: 'animals',
  tags: ['pet food', 'dog food', 'cat food', 'kibble', 'bag', 'pet', '狗粮', '猫粮', '宠物粮', '宠物'],
  fit: [1.01],
  variants: ['plus', 'check', 'heart'],
  // A bag of pet food with a paw print; on hover it tips over to the right, a few pieces of
  // kibble fall from its top, and it rights itself.
  svg: (u) => `${DROPS.map((_, i) => `<circle data-n="k${i}" r="1.3" opacity="0" ${DEEP}/>`).join('')}<g data-n="g">${layer(u, 'b', BAG, u.loS, { extra: `<path d="${PAW}" transform="translate(15.5 15.6)" ${WHITE}/>` })}
    ${layer(u, 's', SEAL, u.upS)}</g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const o = clamp01(p.o), k = wave(o, tip);
    at(E.g, { transform: `translate(${f(-SHIFT * k)} 0) rotate(${f(TILT * k)} ${PIVOT[0]} ${PIVOT[1]})` });
    DROPS.forEach((_, i) => {
      const [x, y, a] = [0, 1, 2].map((j) => wave(o, (t) => kibble(i, t)[j]));
      at(E['k' + i], { cx: f(x), cy: f(y), opacity: f(a) });
    });
  }
});
