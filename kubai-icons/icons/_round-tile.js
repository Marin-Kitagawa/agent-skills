import { OL, circ, WHITE, WHITES } from '../packages/core/src/kit.js';

// The round tile the circle-* communication icons stand on, and the two whites of their marks:
// a solid main piece and a secondary piece in half-clear white, as the send plane's folded wing.
export const TILE = circ(15.5, 12.5, 11.5);
export const tile = (u) => `<g filter="${u.sh}"><g filter="${u.hi}"><path d="${TILE}" fill="${u.loS}"/></g></g><path d="${TILE}" ${OL}/>`;
export const MARK = WHITE;
export const HALF = `${WHITE} opacity="0.62"`;
export const HALF_LINE = `fill="none" ${WHITES} stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity="0.62"`;
// A mask the size of the canvas that hides what its black path covers.
export const cutMask = (id, inner) => `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="-3" width="31" height="31"><rect x="0" y="-3" width="31" height="31" fill="#fff"/>${inner}</mask>`;
