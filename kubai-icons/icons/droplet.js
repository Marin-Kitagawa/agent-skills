import { defineIcon, f, OL, frontPiece, wave, settle, clamp01, at } from '../packages/core/src/kit.js';

const DROP = 'M15.5 1.2L22.152 11.156A8 8 0 1 1 8.848 11.156Z';
const FRONT = frontPiece([15.5, 15.6, 8], [15.5, 15.6, 8], 17.6, 2);

export default defineIcon({
  name: 'droplet',
  zh: '水滴',
  category: 'weather',
  tags: ['water', 'drop', 'liquid', 'humidity', 'ink', '湿度'],
  fit: [1.1, 0, -0.5],
  variants: ['plus', 'minus', 'alert'],
  off: true,
  // A water drop with a lighter lower front; on hover it stretches down from its tip like a
  // drip about to fall, then springs back with a short squash at its base and settles.
  svg: (u) => `<g filter="${u.sh}"><g filter="${u.hi}"><g data-n="a"><path d="${DROP}" fill="${u.loS}"/></g></g></g><g data-n="aO"><path d="${DROP}" stroke-linejoin="round" ${OL}/></g>
    <g filter="${u.hi}"><g data-n="b"><path d="${FRONT}" fill="${u.upS}"/></g></g><g data-n="bO"><path d="${FRONT}" ${OL}/></g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const o = clamp01(p.o);
    // Stretch: taller and narrower, hanging from the tip.
    const s = wave(o, (t) => (t < 0.45 ? Math.sin(Math.PI * settle(t / 0.45)) : 0));
    // Squash: wider and lower, standing on the base, damped.
    const q = wave(o, (t) => { const v = Math.max(0, (t - 0.45) / 0.55); return Math.sin(2 * Math.PI * v) * (1 - v) ** 2; });
    const t = `translate(15.5 1.2) scale(${f(1 - 0.08 * s)} ${f(1 + 0.12 * s)}) translate(-15.5 -1.2)`
      + ` translate(15.5 24.6) scale(${f(1 + 0.08 * q)} ${f(1 - 0.08 * q)}) translate(-15.5 -24.6)`;
    ['a', 'aO', 'b', 'bO'].forEach((n) => at(E[n], { transform: t }));
  }
});
