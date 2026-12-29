import { defineIcon, KR, f, OL, DEEP, DEEPS, rr, at, clamp01 } from '../packages/core/src/kit.js';

// The card behind, and the front card that turns over about its vertical centre line.
const B = { x: 4, y: 3.1, w: 18.4, h: 13 }, F = { x: 8.6, y: 8.4, w: 18.4, h: 13 };
const FX = F.x + F.w / 2, FY = F.y + F.h / 2;
const MARK = 'fill="none" stroke-width="1.6" stroke-linecap="round"';

export default defineIcon({
  name: 'flashcards',
  zh: '记忆卡片',
  category: 'education',
  tags: ['flashcards', 'flash cards', 'study', 'review', 'deck', 'spaced repetition', 'vocabulary', 'quiz', '单词卡', '复习'],
  fit: [1.02],
  variants: ['plus', 'check', 'clock', 'sparkle'],
  badgeAt: [24.6, 4.6],
  // Two index cards in a stack, the front one written with a word; on hover it turns over to show the answer on its back.
  svg: (u) => {
    const back = rr(B.x, B.y, B.w, B.h, KR), front = rr(F.x, F.y, F.w, F.h, KR);
    return `<g filter="${u.sh}"><g filter="${u.hi}"><path d="${back}" fill="${u.loS}"/></g></g><path d="${back}" ${OL}/>
      <g data-n="fr"><g filter="${u.sh}"><g filter="${u.hi}"><path d="${front}" fill="${u.upS}"/></g></g><path data-n="fs" d="${front}" ${DEEP} opacity="0"/><path d="${front}" ${OL}/>
        <path data-n="f0" d="M${FX - 5.2} ${FY - 1.5}H${FX + 5.2}M${FX - 5.2} ${FY + 1.5}H${FX + 1.2}" ${MARK} ${DEEPS}/>
        <path data-n="f1" d="M${FX - 4.2} ${FY - 1.5}H${FX + 4.2}M${FX - 2.4} ${FY + 1.5}H${FX + 2.4}" ${MARK} ${DEEPS} opacity="0"/></g>`;
  },
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    // The card narrows to its centre line, shows its other face there, and widens again.
    const o = clamp01(p.o), s = Math.max(0.001, Math.abs(Math.cos(Math.PI * o))), late = o >= 0.5;
    at(E.fr, { transform: `translate(${f(FX)} 0) scale(${f(s)} 1) translate(${f(-FX)} 0)` });
    at(E.fs, { opacity: f(0.35 * Math.sin(Math.PI * o)) });
    at(E.f0, { opacity: late ? 0 : 1 }); at(E.f1, { opacity: late ? 1 : 0 });
  }
});
