import { defineIcon, f, OL, WHITES, at, rattle, clamp01 } from '../packages/core/src/kit.js';
import { leaf } from './_home-food.js';
import { nudge } from './_place.js';

const ROOT = 'M10.4 9.2Q10.4 6.2 13.4 6.2H17.6Q20.6 6.2 20.6 9.2C20.6 14.2 17.6 21.8 15.5 25C13.4 21.8 10.4 14.2 10.4 9.2Z';

// Centred on the canvas by its outer bounds.
export default nudge(defineIcon({
  name: 'carrot',
  zh: '胡萝卜',
  category: 'food',
  tags: ['vegetable', 'veggie', 'healthy', 'vegan', 'garden', '蔬菜'],
  fit: [1.05, -0.1, 0.1],
  variants: ['plus', 'heart'],
  // A carrot lying at a slant; its leafy top rustles on hover.
  svg: (u) => {
    const lv = leaf([15.5, 7.6], [15.5, 0.2], 2.7) + leaf([14.8, 7.6], [9.6, 1.4], 2.4) + leaf([16.2, 7.6], [21.4, 1.4], 2.4);
    return `<g transform="rotate(38 15.5 12.6)">
      <g data-n="lv"><g filter="${u.hi}"><path d="${lv}" fill="${u.upS}"/></g><path d="${lv}" ${OL}/></g>
      <g filter="${u.sh}"><g filter="${u.hi}"><path d="${ROOT}" fill="${u.loS}"/></g></g><path d="${ROOT}" ${OL}/>
      <path d="M12.2 11.4H14.8M16.2 15.8H18.2" fill="none" stroke-width="1.6" stroke-linecap="round" ${WHITES}/></g>`;
  },
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) { at(E.lv, { transform: `rotate(${f(rattle(clamp01(p.o), 14, 3))} 15.5 7.2)` }); }
}), -2, 1.3);
