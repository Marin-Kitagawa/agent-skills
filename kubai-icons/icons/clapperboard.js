import { defineIcon, KR, f, OL, DEEP, R, rp, rr, at, clamp01, wave } from '../packages/core/src/kit.js';

const BAND = rp(R(4, 7.6, 23, 4.2), [KR, KR, 0, 0]);
const STICK = rp(R(4, 3, 23, 3.6), [1.6, 1.6, 0.8, 0]);
const stripes = (y0, y1, lean) => [7.6, 13.2, 18.8, 24.4].map((x) => rp([[x, y0], [x + 2.8, y0], [x + 2.8 + lean, y1], [x + lean, y1]], 0.3)).join('');

export default defineIcon({
  name: 'clapperboard',
  zh: '场记板',
  category: 'media',
  tags: ['clapper', 'movie', 'film', 'scene', 'take', 'video', '电影'],
  variants: ['plus', 'check'],
  // A film slate whose striped clapper swings open on its hinge on hover, then snaps shut
  // with a small rebound, as at the start of a take.
  svg: (u) => {
    const body = rr(4, 7.6, 23, 15, KR);
    return `<clipPath id="${u.id('b')}"><path d="${BAND}"/></clipPath><clipPath id="${u.id('s')}"><path d="${STICK}"/></clipPath>
    <g filter="${u.sh}"><path d="${body}" fill="${u.lo(15)}"/></g><path d="${body}" ${OL}/>
    <g filter="${u.hi}"><path d="${BAND}" fill="${u.upS}"/></g>
    <path d="${stripes(7.6, 11.8, -2.2)}" clip-path="url(#${u.id('b')})" ${DEEP}/>
    <path d="${BAND}" ${OL}/>
    <g filter="${u.sh}"><g filter="${u.hi}"><g data-n="st"><path d="${STICK}" fill="${u.upS}"/></g></g></g>
    <g data-n="sto"><path d="${stripes(3, 6.6, 2)}" clip-path="url(#${u.id('s')})" ${DEEP}/><path d="${STICK}" ${OL}/></g>`;
  },
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    // Opens to 20 degrees, holds a moment, claps shut fast and bounces once off the band.
    const a = wave(clamp01(p.o), (t) => {
      if (t < 0.36) return -20 * Math.sin(Math.PI / 2 * t / 0.36);
      if (t < 0.46) return -20;
      if (t < 0.6) return -20 * Math.cos(Math.PI / 2 * (t - 0.46) / 0.14);
      const u = (t - 0.6) / 0.4;
      return -5 * Math.sin(Math.PI * u) * (1 - u);
    });
    const t = `rotate(${f(a)} 4 6.6)`;
    at(E.st, { transform: t }); at(E.sto, { transform: t });
  }
});
