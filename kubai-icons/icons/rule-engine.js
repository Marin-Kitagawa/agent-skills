import { defineIcon, f, OL, WHITE, circ, gear, at } from '../packages/core/src/kit.js';
import { ink } from './_iot.js';

const GEAR = gear(8, 11.6, 9.4);

export default defineIcon({
  name: 'rule-engine',
  zh: '规则引擎',
  category: 'development',
  tags: ['rules', 'business rules', 'automation', 'rule chain', '规则'],
  // A gear with a check in it: a rule that is met; on hover the gear turns and the check grows.
  svg: (u) => `<g filter="${u.sh}"><g filter="${u.hi}"><g data-n="g"><path d="${GEAR}" fill="${u.loS}"/></g></g></g><g data-n="go"><path d="${GEAR}" ${OL}/></g><path d="${circ(15.5, 12.5, 6)}" ${WHITE}/>${ink('', 'c')}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.g, { transform: `rotate(${f(45 * p.o)} 15.5 12.5)` });
    at(E.go, { transform: `rotate(${f(45 * p.o)} 15.5 12.5)` });
    const k = 1 + 0.2 * p.o;
    at(E.c, { d: `M${f(15.5 - 2.7 * k)} ${f(12.7)}L${f(15.5 - 0.6 * k)} ${f(12.7 + 2.1 * k)}L${f(15.5 + 2.8 * k)} ${f(12.7 - 2.1 * k)}` });
  }
});
