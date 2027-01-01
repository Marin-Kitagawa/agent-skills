import { defineIcon, f, OL, DEEPS, circ, cloud, frontPiece, at } from '../packages/core/src/kit.js';
import { solid, span } from './_devices.js';

const L = [10.5, 9.9, 4.3], T = [16.1, 6, 5.6], Rc = [20.8, 10.25, 3.95];
const D = cloud(L, T, Rc), FR = frontPiece(L, Rc, 10.4, 1.8);
const X = [6.2, 15.5, 24.8], Y = 21.6;

export default defineIcon({
  name: 'iot-cloud',
  zh: '设备上云',
  category: 'devices',
  tags: ['iot platform', 'cloud platform', 'connected devices', 'device management', 'gateway', '物联网平台'],
  variants: ['check', 'x', 'alert', 'lock', 'cog', 'sync'],
  // A cloud with three devices wired to it; on hover the devices rise towards it one by one.
  svg: (u) => `<path d="M15.5 13V21M6.2 21V19.2Q6.2 17.4 8 17.4H23Q24.8 17.4 24.8 19.2V21" fill="none" stroke-width="2.2" ${DEEPS}/>
      <g filter="${u.sh}"><g filter="${u.hi}"><path d="${D}" fill="${u.loS}"/></g></g><path d="${D}" ${OL}/>
      <g filter="${u.hi}"><path d="${FR}" fill="${u.upS}"/></g><path d="${FR}" ${OL}/>
      ${X.map((x, i) => `${solid(u, circ(x, Y, 2.5), u.upS)}<path data-n="d${i}" d="${circ(x, Y, 2.5)}" fill="${u.pure('#4389FF')}"/>`).join('')}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    X.forEach((_, i) => at(E['d' + i], { opacity: f(span(p.o, i * 0.25, i * 0.25 + 0.45)) }));
  }
});
