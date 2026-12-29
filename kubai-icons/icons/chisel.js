import { defineIcon, f, rp, rr, clamp01, rattle, DEEP } from '../packages/core/src/kit.js';
import { rig, pose } from './_tools-dev.js';
import { nudge } from './_place.js';

// Drawn level with the cutting edge to the left, then laid on the diagonal. The blade keeps
// one width and ends in a single slanted bevel.
const BLADE = rp([[-12.6, -3.7], [1.4, -3.7], [1.4, 3.7], [-7, 3.7]], [0.5, 0.6, 0.6, 0.5]);
const BEVEL = rp([[-12.6, -3.7], [-8.8, -3.7], [-3.2, 3.7], [-7, 3.7]], 0.5);
const HANDLE = rr(3.4, -5, 11.4, 10, 3.8);

// Centred on the canvas by its outer bounds.
export default nudge(defineIcon({
  name: 'chisel',
  zh: '凿子',
  category: 'tools',
  tags: ['carve', 'woodwork', 'carpentry', 'wood', 'cut', '木工', '雕刻'],
  fit: [1.04, -0.1, 0.1],
  // A wood chisel with an even blade and a single slanted bevel; on hover it is struck forward into the work.
  svg: (u) => rig(u, 'c', [
    { d: BLADE, fill: u.loS },
    { d: BEVEL, fill: u.upS, sh: false },
    `<path d="${rr(0.8, -4.1, 3.2, 8.2, 0.8)}" ${DEEP}/>`,
    { d: HANDLE, fill: u.upS }
  ]),
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const o = clamp01(p.o), x = -3 * o + rattle(o, 5, 3);
    pose(E, 'c', 4, `translate(16.2 11.8) rotate(-45) translate(${f(x)} 0)`);
  }
}), -1.5, 3.3);
