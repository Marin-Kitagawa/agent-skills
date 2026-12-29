import { defineIcon, f, OL, DEEPS, circ, at } from '../packages/core/src/kit.js';

const C = [15.5, 14.8], RAYS = [130, 90, 50];

export default defineIcon({
  name: 'lamp-ceiling',
  zh: '吊灯',
  category: 'home',
  tags: ['ceiling light', 'pendant lamp', 'hanging lamp', 'light', 'lighting', 'chandelier', '灯', '照明'],
  fit: [1.14, 0, 0.7],
  variants: ['plus', 'cog', 'clock'],
  off: true,
  // A pendant lamp hanging from its cord; on hover the bulb lights up and its rays reach further.
  svg: (u) => {
    const r = 10, [cx, cy] = C;
    const shade = `M${f(cx - r)} ${f(cy)}A${f(r)} ${f(r)} 0 0 1 ${f(cx + r)} ${f(cy)}Z`;
    const bulb = circ(cx, cy, 3.6);
    return `<path d="M15.5 1.4V7.4" fill="none" stroke-width="2.2" stroke-linecap="round" ${DEEPS}/>
      <g filter="${u.hi}"><path d="${bulb}" fill="${u.upS}"/></g>
      <path data-n="glow" d="${bulb}" fill="#fff"/><path d="${bulb}" ${OL}/>
      <g filter="${u.sh}"><g filter="${u.hi}"><path d="${shade}" fill="${u.loS}"/></g></g><path d="${shade}" ${OL}/>
      ${RAYS.map((_, i) => `<path data-n="r${i}" fill="none" stroke-width="1.6" stroke-linecap="round" ${DEEPS}/>`).join('')}`;
  },
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.glow, { opacity: f(p.o) });
    const [cx, cy] = C, r0 = 6.6, r1 = 8.4 + 0.8 * p.o;
    RAYS.forEach((deg, i) => {
      const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
      at(E[`r${i}`], { d: `M${f(cx + r0 * c)} ${f(cy + r0 * s)}L${f(cx + r1 * c)} ${f(cy + r1 * s)}` });
    });
  }
});
