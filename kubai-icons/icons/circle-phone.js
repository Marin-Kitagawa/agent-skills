import { defineIcon, f, at, clamp01, rattle } from '../packages/core/src/kit.js';
import { handset } from './_comm-people.js';
import { tile, MARK, HALF_LINE } from './_round-tile.js';

const PH = [13, 15], PA = [15.1, 12.9];
const arc = (r) => {
  const p = (d) => [PA[0] + r * Math.cos(d * Math.PI / 180), PA[1] + r * Math.sin(d * Math.PI / 180)];
  const a = p(-76), b = p(-14);
  return `M${f(a[0])} ${f(a[1])}A${f(r)} ${f(r)} 0 0 1 ${f(b[0])} ${f(b[1])}`;
};

export default defineIcon({
  name: 'circle-phone',
  zh: '圆形电话',
  category: 'communication',
  tags: ['phone', 'call', 'handset', 'ring', 'button', '电话'],
  // A round tile with a white handset and two half-clear sound arcs in the corner it curls
  // round; on hover the handset rattles and the arcs spread out.
  svg: (u) => `${tile(u)}<path data-n="w1" ${HALF_LINE}/><path data-n="w2" ${HALF_LINE}/><path data-n="hd" ${MARK}/>`,
  target: (h) => ({ o: h ? 1 : 0, r: h ? [3.4, 7.6] : [3, 7.2] }),
  draw(p, E) {
    at(E.hd, { d: handset(PH[0], PH[1], 0.86, rattle(clamp01(p.o), 14, 3)) });
    at(E.w1, { d: arc(p.r[0]) }); at(E.w2, { d: arc(p.r[1]) });
  }
});
