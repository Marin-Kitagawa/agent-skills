import { defineIcon, f, OL, DEEPS, rp, rr, at, rattle, clamp01 } from '../packages/core/src/kit.js';
import { nudge } from './_place.js';

// Centred on the canvas by its outer bounds.
export default nudge(defineIcon({
  name: 'broom',
  zh: '扫帚',
  category: 'home',
  tags: ['sweep', 'clean', 'cleanup', 'housework', 'tidy', '清扫', '打扫'],
  fit: [0.99, 0.5, -1.7],
  variants: ['check'],
  // A broom leaning at an angle; it sweeps to and fro on hover and comes to rest.
  svg: (u) => {
    const bristles = rp([[10, 14.4], [21, 14.4], [24.4, 24.8], [6.6, 24.8]], [0.8, 0.8, 1.4, 1.4]);
    const band = rr(10.2, 11.4, 10.6, 4.4, 1.4);
    return `<g data-n="g">
      <path d="M15.5 0.8V12.4" fill="none" stroke-width="2.6" stroke-linecap="round" ${DEEPS}/>
      <g filter="${u.sh}"><g filter="${u.hi}"><path d="${bristles}" fill="${u.upS}"/></g></g><path d="${bristles}" ${OL}/>
      <path d="M12.6 18.4V22.4M18.4 18.4V22.4" fill="none" stroke-width="1.6" stroke-linecap="round" ${DEEPS} stroke-opacity=".45"/>
      <g filter="${u.hi}"><path d="${band}" fill="${u.loS}"/></g><path d="${band}" ${OL}/>
    </g>`;
  },
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const a = 30 + rattle(clamp01(p.o), 14, 2);
    at(E.g, { transform: `rotate(${f(a)} 15.5 12.2)` });
  }
}), 2.8, -1);
