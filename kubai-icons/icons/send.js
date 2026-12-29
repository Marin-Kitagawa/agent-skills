import { defineIcon, f, OL, rp, at, clamp01, wave } from '../packages/core/src/kit.js';

export default defineIcon({
  name: 'send',
  zh: '发送',
  category: 'communication',
  tags: ['paper plane', 'submit', 'message', 'deliver', '投递'],
  fit: [1.12, 0.6, -0.6],
  variants: ['check', 'clock', 'x', 'alert'],
  // A paper plane with its folded wing in front; on hover it flies off up and to the right,
  // shrinking into the distance, and glides back in from the lower left to its place.
  svg: (u) => {
    const back = rp([[3.8, 11.4], [26.4, 2.4], [16.6, 24]], [1.4, 1.2, 1.4]);
    const wing = rp([[26.4, 2.4], [13.4, 13.6], [16.6, 24]], [1.2, 0.8, 1.4]);
    return `<g data-n="g"><g filter="${u.sh}"><g filter="${u.hi}"><path d="${back}" fill="${u.loS}"/></g></g><path d="${back}" ${OL}/>
      <g filter="${u.hi}"><path d="${wing}" fill="${u.upS}"/></g><path d="${wing}" ${OL}/></g>`;
  },
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const o = clamp01(p.o);
    // k runs 0 to 1 on the way out and -1 to 0 on the way back in; the plane is hidden between.
    const k = wave(o, (t) => (t < 0.34 ? (t / 0.34) ** 1.6 : t < 0.42 ? 1 : -((1 - (t - 0.42) / 0.58) ** 3)));
    const vis = wave(o, (t) => (t < 0.22 ? 1 : t < 0.34 ? 1 - (t - 0.22) / 0.12 : t < 0.42 ? 0 : Math.min(1, (t - 0.42) / 0.14)));
    const d = k > 0 ? 6.4 * k : 4.4 * k, s = 1 - 0.26 * Math.abs(k);
    at(E.g, {
      transform: `translate(${f(15.1 + d - 0.4)} ${f(13.2 - d + 0.2)}) scale(${f(s)}) translate(-15.1 -13.2)`,
      opacity: f(vis)
    });
  }
});
