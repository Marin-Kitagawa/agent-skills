import { defineIcon, rp, rr, f, DEEP } from '../packages/core/src/kit.js';
import { rig, pose } from './_tools-dev.js';

const GRIP = rr(1.6, 7.5, 11.4, 10, 3.6);
const SHAFT = rp([[11, 10.5], [25.2, 10.5], [29, 11.5], [29, 13.5], [25.2, 14.5], [11, 14.5]], [0.3, 0.4, 0.3, 0.3, 0.4, 0.3]);

// The grooves sit STEP degrees apart around the grip, seen from the side: each one thins toward
// the edge and is gone at 90 degrees, which is where the outer one is at rest.
const STEP = 60, RAD = Math.PI / 180;

export default defineIcon({
  name: 'screwdriver',
  zh: '螺丝刀',
  category: 'tools',
  tags: ['screw', 'repair', 'fix', 'assemble', '起子'],
  fit: [1.06, -1.3, 1.4],
  // A screwdriver; on hover it pushes in and the grooves on its grip roll past as it turns.
  svg: (u) => `<clipPath id="${u.id('grip')}"><path d="${GRIP}"/></clipPath>` + rig(u, 's', [
    { d: SHAFT, fill: u.loS },
    { d: GRIP, fill: u.upS },
    `<g clip-path="url(#${u.id('grip')})"><path data-n="gv" ${DEEP} fill-opacity=".55"/></g>`
  ]),
  target: (h) => ({ x: h ? 1.4 : 0, g: h ? STEP : 0 }),
  draw(p, E) {
    let d = '';
    for (let k = -1; k < 2; k++) {
      const a = p.g + (k - 0.5) * STEP;
      if (Math.abs(a) >= 90) continue;
      const y = 12.5 + 5 * Math.sin(a * RAD), t = 0.9 * Math.cos(a * RAD);
      d += `M4.2 ${f(y - t)}H10.6V${f(y + t)}H4.2Z`;
    }
    E.gv.setAttribute('d', d);
    pose(E, 's', 3, `rotate(135 15.5 12.5) translate(${f(p.x)} 0)`);
  }
});
