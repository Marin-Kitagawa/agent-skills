import { defineIcon, f, OL, rp, at, clamp01, wave } from '../packages/core/src/kit.js';
import { retrace, dashOff } from './_security-time-health.js';
import { MARK, tick } from './_interface.js';

// A scalloped seal: sixteen points alternating between two radii.
const SEAL = rp(Array.from({ length: 16 }, (_, i) => {
  const a = i * Math.PI / 8, r = i % 2 ? 9.6 : 11.8;
  return [15.5 + r * Math.sin(a), 12.5 - r * Math.cos(a)];
}), 2.2);

export default defineIcon({
  name: 'badge',
  zh: '认证',
  category: 'interface',
  tags: ['verified', 'badge-check', 'seal', 'rosette', 'certified', 'approved', '徽章'],
  fit: [1.05],
  // A seal of approval; on hover it turns one scallop past and back, and its upright tick is
  // written again, like badge-verified.
  svg: (u) => `<g filter="${u.sh}"><g filter="${u.hi}"><g data-n="seal"><path d="${SEAL}" fill="${u.loS}"/></g></g></g>
    <g data-n="sealO"><path d="${SEAL}" ${OL}/></g>
    <path data-n="tk" d="${tick(0.95)}" pathLength="10" stroke-dasharray="10 10" ${MARK}/>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const o = clamp01(p.o);
    // One scallop is 45 degrees; the turn overshoots by a few degrees and settles back.
    const r = wave(o, (t) => {
      const a = Math.min(1, t / 0.5), u = Math.max(0, (t - 0.3) / 0.7);
      return 45 * a * a * (3 - 2 * a) + 6 * Math.sin(Math.PI * u) * (1 - u);
    });
    const t = `rotate(${f(r)} 15.5 12.5)`;
    at(E.tk, { 'stroke-dashoffset': dashOff(retrace(o)) });
    at(E.seal, { transform: t }); at(E.sealO, { transform: t });
  }
});
