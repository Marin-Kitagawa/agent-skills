import { defineIcon, f, rp, at, clamp01, wave } from '../packages/core/src/kit.js';
import { TILE, tile, MARK, HALF } from './_round-tile.js';

// send's paper plane, scaled down onto the tile
const SRC = { A: [3.8, 11.4], T: [26.4, 2.4], B: [16.6, 24], F: [13.4, 13.6] };
const P = Object.fromEntries(Object.entries(SRC).map(([k, [x, y]]) => [k, [15.3 + (x - 15.1) * 0.6, 12.8 + (y - 13.2) * 0.6]]));
const PC = [(P.A[0] + P.T[0] + P.B[0]) / 3, (P.A[1] + P.T[1] + P.B[1]) / 3];

export default defineIcon({
  name: 'circle-send',
  zh: '圆形发送',
  category: 'communication',
  tags: ['send', 'paper plane', 'submit', 'message', 'button', '发送'],
  // A round tile with a white paper plane and its half-clear folded wing; on hover the plane
  // flies off up and to the right and glides back in from the lower left, clipped by the tile.
  svg: (u) => {
    const clip = u.id('c');
    return `<clipPath id="${clip}"><path d="${TILE}"/></clipPath>${tile(u)}
      <g clip-path="url(#${clip})"><g data-n="g">
        <path d="${rp([P.A, P.T, P.F, P.B], [0.9, 0.7, 0.4, 0.9])}" ${MARK}/>
        <path d="${rp([P.T, P.F, P.B], [0.7, 0.4, 0.9])}" ${HALF}/></g></g>`;
  },
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const o = clamp01(p.o);
    const k = wave(o, (t) => (t < 0.34 ? (t / 0.34) ** 1.6 : t < 0.42 ? 1 : -((1 - (t - 0.42) / 0.58) ** 3)));
    const vis = wave(o, (t) => (t < 0.22 ? 1 : t < 0.34 ? 1 - (t - 0.22) / 0.12 : t < 0.42 ? 0 : Math.min(1, (t - 0.42) / 0.14)));
    const d = k > 0 ? 9 * k : 7 * k, s = 1 - 0.2 * Math.abs(k);
    at(E.g, { transform: `translate(${f(PC[0] + d)} ${f(PC[1] - d)}) scale(${f(s)}) translate(${f(-PC[0])} ${f(-PC[1])})`, opacity: f(vis) });
  }
});
