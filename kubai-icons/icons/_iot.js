// Shared pieces for the internet of things icons: the wireless signal on their faces.
import { f, KR, OL, DEEP, WHITE, WHITES, DEEPS, rr, circ, arrow, wave, settle, at } from '../packages/core/src/kit.js';
import { arcPath, solid, span } from './_devices.js';

/** A wireless signal: a dot at (x, y) and two arcs above it. */
export const signal = (x, y, { dot = 1.4, r = [3.6, 6.6], a = [46, 38], w = 1.6, deep = false } = {}) => `<path d="${circ(x, y, dot)}" ${deep ? DEEP : WHITE}/>`
  + r.map((v, i) => `<path data-n="w${i + 1}" d="${arcPath(x, y, v, -a[i], a[i])}" fill="none" stroke-width="${w}" stroke-linecap="round" ${deep ? DEEPS : WHITES}/>`).join('');
/** How far through a dip from 1 to 0.25 and back a part is, between moments a and b of the hover. */
export const blink = (o, a, b) => f(1 - 0.75 * wave(o, (t) => Math.sin(Math.PI * settle(span(t, a, b)))));
/** The signal's arcs, w1 then w2, blink one after the other: it goes out from the middle. */
export const signalOut = (o, E) => { at(E.w1, { opacity: blink(o, 0, 0.55) }); at(E.w2, { opacity: blink(o, 0.3, 0.9) }); };
/** A round-ended line, dark blue unless paint says otherwise; n names it. */
export const ink = (d, n = '', w = 2.2, paint = DEEPS) => `<path${n ? ` data-n="${n}"` : ''} d="${d}" fill="none" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${paint}/>`;
/** A small dark blue shape; n names it. */
export const spot = (d, n = '', paint = DEEP) => `<path${n ? ` data-n="${n}"` : ''} d="${d}" ${paint}/>`;
/** A dark blue arrow from (x1, y1) to (x2, y2) in a group named n, so it moves as one. */
export const pointer = (n, x1, y1, x2, y2) => { const a = arrow(x1, y1, x2, y2, 4, 3.6); return `<g data-n="${n}">${ink(a.shaft)}${spot(a.head)}</g>`; };
/** A bright copy of a shape that fades in over it, for a part that lights up. */
export const lit = (u, n, d) => `<path data-n="${n}" d="${d}" fill="${u.pure('#4389FF')}"/>`;
/** Moves a named part by (x, y). */
export const move = (el, x, y = 0) => at(el, { transform: `translate(${f(x)} ${f(y)})` });
/** The pair of curly braces of thing-model and api-gateway, named l and r. */
export const braces = () => ink('M10 1.6H9.4A3 3 0 0 0 6.4 4.6V9.9A2.6 2.6 0 0 1 3.8 12.5A2.6 2.6 0 0 1 6.4 15.1V20.4A3 3 0 0 0 9.4 23.4H10', 'l', 2.4)
  + ink('M21 1.6H21.6A3 3 0 0 1 24.6 4.6V9.9A2.6 2.6 0 0 0 27.2 12.5A2.6 2.6 0 0 0 24.6 15.1V20.4A3 3 0 0 1 21.6 23.4H21', 'r', 2.4);
/** firmware's chip: two pins above and below, the case and a lighter plate. */
export const chip = (u) => ink('M11 2.6V0.6M20 2.6V0.6M11 22.4V24.4M20 22.4V24.4') + solid(u, rr(4.6, 3.2, 21.8, 18.6, KR), u.loS)
  + `<g filter="${u.hi}"><path d="${rr(7.2, 5.8, 16.6, 13.4, 1.8)}" fill="${u.upS}"/></g><path d="${rr(7.2, 5.8, 16.6, 13.4, 1.8)}" ${OL}/>`;
/** A device lying flat, its top at y: the case and two white status lights, named a and b. */
export const flat = (u, y, h = 9.6) => solid(u, rr(4, y, 23, h, KR), u.loS) + spot(circ(8.8, y + h / 2, 1.5), 'a', WHITE) + spot(circ(13.4, y + h / 2, 1.5), 'b', WHITE);
