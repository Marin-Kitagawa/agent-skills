import { defineIcon, f, OL, DEEP, DEEPS, rp, rr, at, bump, clamp01 } from '../packages/core/src/kit.js';
import { back, front } from './_b1-home.js';

const CHAIN_X = 20;

export default defineIcon({
  name: 'floor-lamp',
  zh: '落地灯',
  category: 'home',
  tags: ['light', 'standing lamp', 'living room', 'lighting', '灯', '立灯'],
  fit: [1.05, 0, 0.6],
  off: true,
  // A tall standing lamp with a pull chain; on hover the chain is tugged and the shade lights up.
  svg: (u) => {
    // The chain starts behind the shade, so it stays attached when it is tugged.
    const shade = rp([[11, 0.2], [20, 0.2], [24, 8.4], [7, 8.4]], [1.2, 1.2, 1.4, 1.4]);
    const beam = rp([[8.8, 9], [22.2, 9], [26.4, 22.6], [4.6, 22.6]], 1.2);
    return `<path data-n="beam" d="${beam}" data-t="fill:#D3E2FC" opacity="0"/>
      <path d="M15.5 7V22.4" fill="none" stroke-width="2.6" stroke-linecap="round" ${DEEPS}/>
      <g data-n="pull"><path d="M${CHAIN_X} 5.6V12.8" fill="none" stroke-width="1.6" ${DEEPS}/><circle cx="${CHAIN_X}" cy="13.8" r="1.5" ${DEEP}/></g>
      ${back(u, rr(9.7, 21, 11.6, 3.4, 1.7))}
      ${front(u, shade)}
      <path data-n="glow" d="${shade}" fill="#fff" opacity="0"/><path d="${shade}" ${OL}/>`;
  },
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const o = clamp01(p.o), g = f(0.9 * clamp01((o - 0.2) / 0.5));
    at(E.pull, { transform: `translate(0 ${f(2.4 * bump(o))})` });
    at(E.glow, { opacity: g });
    at(E.beam, { opacity: g });
  }
});
