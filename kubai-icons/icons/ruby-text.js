import { defineIcon, f, OL, DEEPS, rr, at, clamp01, bump } from '../packages/core/src/kit.js';
import { card } from './_files-text.js';

// The reading strip: a small tag above the base character, w wide, raised by dy.
const S = { y: 5.6, h: 5.6 };
const strip = (dy, w) => rr(15.5 - w / 2, S.y + dy, w, S.h, S.h / 2);
// The line of reading text on the strip, kept 2 clear of its ends.
const reading = (dy, w) => {
  const y = f(S.y + S.h / 2 + dy), a = w / 2 - 2.8;
  return `M${f(15.5 - a)} ${y}H${f(15.5 + a)}`;
};

export default defineIcon({
  name: 'ruby-text',
  zh: '注音',
  category: 'text',
  tags: ['ruby', 'furigana', 'pinyin', 'zhuyin', 'reading', 'pronunciation', 'annotation', '注音', '拼音'],
  off: true,
  allow: { text: 'the base character is the point of the icon' },
  // A card with a large character and a small reading strip above it; on hover the strip lifts clear of the character and widens as its reading writes out.
  svg: (u) => card(u, `<text x="15.5" y="19.8" text-anchor="middle" font-size="8.4" font-weight="700" fill="#fff" data-w="fill">字</text>
    <g filter="${u.hi}"><path data-n="st" fill="${u.upS}"/></g><path data-n="sto" ${OL}/>
    <path data-n="kn" fill="none" stroke-width="1.6" stroke-linecap="round" ${DEEPS}/>`),
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const o = clamp01(p.o), dy = -1.2 * o - 0.5 * bump(o), w = 9.6 + 4 * o;
    const d = strip(dy, w);
    at(E.st, { d }); at(E.sto, { d });
    at(E.kn, { d: reading(dy, w) });
  }
});
