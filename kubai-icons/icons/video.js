import { defineIcon, KR, f, OL, rp, rr, at } from '../packages/core/src/kit.js';

const BODY = rr(4.6, 6.8, 15, 11.4, KR);

export default defineIcon({
  name: 'video',
  zh: '视频',
  category: 'media',
  tags: ['camera', 'record', 'film', 'movie'],
  fit: [1.16, 0.5],
  variants: ['plus', 'check', 'x', 'lock', 'sparkle'],
  off: true,
  // A video camera with its lens hood tucked behind the body; the hood opens wider and the
  // record light grows on hover.
  svg: (u) => `<g filter="${u.sh}"><g filter="${u.hi}"><path data-n="lens" fill="${u.upS}"/></g></g><path data-n="lensO" ${OL}/>
      <g filter="${u.sh}"><g filter="${u.hi}"><path d="${BODY}" fill="${u.loS}"/></g></g><path d="${BODY}" ${OL}/>
      <circle data-n="dot" cx="9" cy="10.9" fill="#fff" data-w="fill"/>`,
  target: (h) => ({ w: h ? [7.2, 5.8] : [6.4, 4.6], dot: h ? 2.1 : 1.6 }),
  draw(p, E) {
    const [wx, wy] = p.w;
    // The hood's narrow end sits under the body, so only its flared mouth shows.
    const d = rp([[16, 9.8], [19.6 + wx, 12.5 - wy], [19.6 + wx, 12.5 + wy], [16, 15.2]], [0, 2, 2, 0]);
    at(E.lens, { d }); at(E.lensO, { d });
    at(E.dot, { r: f(p.dot) });
  }
});
