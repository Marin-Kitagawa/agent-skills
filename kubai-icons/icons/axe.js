import { defineIcon, rr, f, rattle, clamp01 } from '../packages/core/src/kit.js';
import { rig, pose } from './_tools-dev.js';
import { nudge } from './_place.js';

const HANDLE = rr(13.5, 3.4, 4.2, 20.6, 2);
const HEAD = 'M19.4 2.5V10.3H13L8.2 13.1Q5.2 14.5 4.5 11.4Q3.6 6.4 4.5 1.4Q5.2 -1.7 8.2 -0.3L13 2.5Z';

// Centred on the canvas by its outer bounds.
export default nudge(defineIcon({
  name: 'axe',
  zh: '斧头',
  category: 'tools',
  tags: ['chop', 'wood', 'cut', 'hatchet', '斧子'],
  fit: [0.98, 0.1, 1],
  // An axe; on hover it draws back, chops, and settles after a small rebound.
  svg: (u) => rig(u, 'x', [{ d: HANDLE, fill: u.loS }, { d: HEAD, fill: u.upS }]),
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const a = rattle(clamp01(p.o), 13, 3);
    pose(E, 'x', 2, `translate(-1.6 0.4) rotate(${f(32 + a)} 15.6 22.6)`);
  }
}), -3.5, 0.5);
