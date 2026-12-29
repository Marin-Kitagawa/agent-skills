import { defineIcon, OL, clamp01, rattle, at } from '../packages/core/src/kit.js';
import { handset } from './_comm-people.js';

export default defineIcon({
  name: 'phone',
  zh: '电话',
  category: 'communication',
  tags: ['call', 'handset', 'telephone', 'contact', '通话'],
  fit: [1.09],
  variants: ['plus', 'x', 'clock', 'right', 'lock'],
  // The lower right corner holds the mouthpiece; the corner the handset curls round is free.
  badgeAt: [22.6, 5.8],
  // A telephone handset; on hover it rings, rattling in place and settling again.
  svg: (u) => `<g filter="${u.sh}"><g filter="${u.hi}"><path data-n="hd" fill="${u.loS}"/></g></g><path data-n="hdO" ${OL}/>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const d = handset(15.5, 12.5, 1.72, rattle(clamp01(p.o), 14, 3));
    at(E.hd, { d }); at(E.hdO, { d });
  }
});
