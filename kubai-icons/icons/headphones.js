import { defineIcon, f, OL, rr, at, clamp01, wave, scaleAt } from '../packages/core/src/kit.js';

export default defineIcon({
  name: 'headphones',
  zh: '耳机',
  category: 'music',
  tags: ['audio', 'listen', 'music', 'headset'],
  fit: [1.03, 0, -0.9],
  variants: ['check', 'x'],
  off: true,
  // Headphones that bob to a beat on hover: twice the band flexes wider and the cups pump
  // out and back, then they settle.
  svg: (u) => {
    const band = 'M4.4 14.4A11.1 11.1 0 0 1 26.6 14.4H24A8.5 8.5 0 0 0 7 14.4Z';
    const cup = rr(0, 0, 6.8, 10.6, 3);
    return `<g data-n="bd"><g filter="${u.sh}"><g filter="${u.hi}"><path d="${band}" fill="${u.loS}"/></g></g><path d="${band}" ${OL}/></g>
      <g data-n="l"><g filter="${u.sh}"><g filter="${u.hi}"><path d="${cup}" fill="${u.upS}"/></g></g><path d="${cup}" ${OL}/></g>
      <g data-n="r"><g filter="${u.sh}"><g filter="${u.hi}"><path d="${cup}" fill="${u.upS}"/></g></g><path d="${cup}" ${OL}/></g>`;
  },
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const d = wave(clamp01(p.o), (t) => 2.2 * (1 - t) * Math.sin(2 * Math.PI * t) ** 2);
    at(E.bd, { transform: scaleAt(1 + d / 11.1, 15.5, 14.4, 1) });
    at(E.l, { transform: `translate(${f(3.6 - d)} 12.6)` });
    at(E.r, { transform: `translate(${f(20.6 + d)} 12.6)` });
  }
});
