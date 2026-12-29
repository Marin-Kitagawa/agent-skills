import { defineIcon, f, OL, WHITES, DEEPS, rr, at, clamp01, bump } from '../packages/core/src/kit.js';
import { typedPage } from './_files-text.js';

// The tag that sticks out past the page's right edge.
const TAG = { x: 10.7, y: 11.6, w: 16.3, h: 8.6 };
const TAG_PATH = rr(TAG.x, TAG.y, TAG.w, TAG.h, 2.2);
// The letters P, D and F, 4.2 tall, 1.2 wide strokes with a gap of 1.3 between letters.
const TOP = TAG.y + 2.2, BOT = TOP + 4.2, MID = TOP + 2.1;
const P = 13.3, D = 17.75, F = 22.55;
const LETTERS = `M${P} ${f(BOT)}V${f(TOP)}H${P + 0.9}A1.05 1.05 0 0 1 ${P + 0.9} ${f(MID)}H${P}`
  + `M${D} ${f(BOT)}V${f(TOP)}H${f(D + 0.5)}A1.8 2.1 0 0 1 ${f(D + 0.5)} ${f(BOT)}Z`
  + `M${f(F + 1.8)} ${f(TOP)}H${F}V${f(BOT)}M${F} ${f(MID)}H${f(F + 1.5)}`;
const GLYPH = 'fill="none" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"';
const CX = TAG.x + TAG.w / 2, CY = TAG.y + TAG.h / 2;

export default defineIcon({
  name: 'file-pdf',
  zh: 'PDF 文档',
  category: 'files',
  tags: ['pdf', 'document', 'file', 'portable', 'reader', '文档', 'PDF'],
  fit: [1, -0.8],
  by: 'hissincn',
  // A page with two lines of text and a PDF tag sticking out past its edge; on hover the second line writes out and the tag lifts with a pop.
  svg: (u) => typedPage(u, `<path d="M9.6 4.8H16" class="ln" ${WHITES}/><path data-n="l2" class="ln" ${WHITES}/>
    <g data-n="tag"><g filter="${u.sh}"><g filter="${u.hi}"><path d="${TAG_PATH}" fill="${u.upS}"/></g></g><path d="${TAG_PATH}" ${OL}/>
      <path d="${LETTERS}" ${GLYPH} ${DEEPS}/></g>`),
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const o = clamp01(p.o), s = 1 + 0.08 * bump(o);
    at(E.l2, { d: `M9.6 7.8H${f(13.8 + 2.2 * o)}` });
    at(E.tag, { transform: `translate(0 ${f(-0.8 * o)}) translate(${f(CX)} ${f(CY)}) scale(${f(s)}) translate(${f(-CX)} ${f(-CY)})` });
  }
});
