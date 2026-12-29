// @vitest-environment jsdom
// The site draws line icons in other shapes with the skill's engine. The packages must be able to
// show and animate what it draws, and the shape as designed must be exactly the packages' own.
import { describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createIcon, toSvg } from 'kubai-icons';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { createKubaiIcon } from 'kubai-icons-react';
import { lineMarkup, lineStill } from '../packages/core/src/line.js';
import { drawShaped } from '../packages/style/src/engine.js';
import { ENGINE_VERSION, isRound, LINE_SHAPES, pointOf, ROUND, shapeAt, shapeCommand } from '../site/src/lib/line.ts';
import { cutPoints, dropEmpty } from '../styles/line/kit.mjs';
import { ENGINE_VERSION as engineVersion, PRESETS, shapeAt as engineShapeAt } from '../styles/line/styles.mjs';

const dir = path.resolve(__dirname, '../icons-line');
const names = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5));
const def = (name) => JSON.parse(fs.readFileSync(path.join(dir, `${name}.json`), 'utf8'));
const VARIANTS = ['outline', 'line-duo', 'fill', 'solid-tint'];
const SHARP = LINE_SHAPES.find((x) => x.value === 'sharp').shape;
const made = (m) => m.replace(/ data-made="[^"]*"/, '');

describe('line icon shapes', () => {
  it('names the shapes the engine was checked at', () => {
    expect(Object.fromEntries(LINE_SHAPES.map((x) => [x.value, x.shape]))).toEqual(PRESETS);
    expect(isRound(ROUND)).toBe(true);
  });

  it('shows the version of the engine on the site', () => {
    expect(ENGINE_VERSION).toBe(engineVersion);
  });

  it('draws the shape as designed exactly as the packages do, at any stroke', () => {
    const differ = [];
    // every icon once, going through the variants and strokes
    names.forEach((name, i) => {
      const variant = VARIANTS[i % 4], s = [0.5, 1.75, 2, 2.25, 3][i % 5], d = def(name);
      if (made(drawShaped({ name, variant, s, shape: ROUND })) !== lineMarkup(d, { s, variant })) differ.push(`${name} ${variant} ${s}`);
    });
    expect(differ).toEqual([]);
  }, 120000);

  it('draws the still file as the packages do', () => {
    for (const name of ['lock', 'folder-plus', 'mail', 'video-off']) for (const variant of VARIANTS) {
      const still = drawShaped({ name, variant, s: 2, shape: ROUND, still: { color: '#5A76F2', size: 32 } });
      const own = lineStill(def(name), { s: 2, variant, color: '#5A76F2', size: 32 });
      // what is drawn; the packages' file also keeps the masks of parts only shown on hover
      const paths = (svg) => [...svg.replace(/<defs>.*<\/defs>/, '').matchAll(/ d="([^"]+)"/g)].map((m) => m[1]);
      expect(paths(still), `${name} ${variant}`).toEqual(paths(own));
      expect(still).not.toMatch(/data-l|pathLength|__K__|currentColor/);
    }
  });

  // every icon once, a quarter of them in each variant: a test of its own, so each has its own time limit
  it.each(VARIANTS)('draws every icon at the ends of the stroke range without failing: %s', (variant) => {
    const bad = [];
    names.forEach((name, i) => {
      if (VARIANTS[i % 4] !== variant) return;
      const s = i % 2 ? 3 : 0.25;
      for (const shape of [SHARP, { corner: 0.43, smooth: 0.2, space: 0.7, cap: i % 3 ? 'round' : 'flat' }]) {
        try { if (/NaN|undefined|Infinity/.test(drawShaped({ name, variant, s, shape }))) bad.push(`${name} ${variant} ${s}`); } catch (e) { bad.push(`${name} ${variant} ${s}: ${e.message}`); }
      }
    });
    expect(bad).toEqual([]);
  }, 120000);

  it('is shown and animated by the packages as a finished icon', () => {
    const frames = [];
    vi.stubGlobal('requestAnimationFrame', (fn) => frames.push(fn));
    vi.stubGlobal('cancelAnimationFrame', () => {});
    try {
      const markup = drawShaped({ name: 'lock', variant: 'fill', s: 2, shape: SHARP });
      const icon = { name: 'lock', viewBox: '0 0 24 24', style: 'line', tap: false, line: { w: {}, fx: def('lock').fx }, markup };
      // the drawing is final: options for redrawing leave it alone
      expect(toSvg(icon, { id: 'x', strokeWidth: 1, variant: 'outline' })).toContain(markup.replaceAll('__K__', 'x'));
      const svg = createIcon(icon);
      expect(svg.getAttribute('data-variant')).toBe('fill');
      svg.kubai.hover(true);
      frames.shift()(performance.now() + 120);
      expect(svg.innerHTML).toMatch(/transform="translate/);
      expect(svg.innerHTML).not.toContain('NaN');
      expect(renderToString(createElement(createKubaiIcon('Lock', icon), { size: 32 }))).toContain('kubai-line');
    } finally { vi.unstubAllGlobals(); }
  });

  it('has one scale from round to sharp, the same for the site and the command', () => {
    for (let v = 0; v <= 100; v++) {
      expect(shapeAt(v), String(v)).toEqual(engineShapeAt(v));
      expect(shapeAt(pointOf(shapeAt(v)))).toEqual(shapeAt(v));
    }
    LINE_SHAPES.forEach((x, i) => expect(shapeAt([0, 33, 67, 100][i])).toEqual(x.shape));
    expect(shapeCommand(ROUND)).toBe('npx kubai-icons-style@latest round');
    expect(shapeCommand(shapeAt(50))).toBe('npx kubai-icons-style@latest 50');
    expect(shapeCommand({ ...ROUND, corner: 0.4 })).toBe('npx kubai-icons-style@latest --corners 40 --curves 100 --spacing 100 --ends round');
    expect(pointOf({ ...ROUND, corner: 0.4 })).toBe(null);
  });

  it('closes the joins of sharp icons', () => {
    // a side of no length is left out, so the corner beside it keeps its point
    expect(dropEmpty('M2 17V17A10 10 0 0 1 22 17V17Z')).toBe('M2 17A10 10 0 0 1 22 17Z');
    expect(dropEmpty('M5 5L5 5')).toBe('M5 5L5 5');
    // a sharp corner is cut across, where the round join ended; a right angle is left alone
    expect(cutPoints('M2 20L5 4L8 20', 44.5)).toBe('M2 20L5 4L5.02 4L8 20');
    expect(cutPoints('M2 20L2 4L8 4', 44.5)).toBe('M2 20L2 4L8 4');
    // the arms of a badge's plus are of one length, also over the filled part it is cleared from
    const plus = drawShaped({ name: 'user-round-plus', variant: 'fill', s: 2, shape: SHARP }).match(/<g data-l="badge">.*?<\/g>/g).at(-1).match(/ d="([^"]+)"/)[1];
    const n = plus.match(/-?[\d.]+/g).map(Number), xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2);
    expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(Math.max(...ys) - Math.min(...ys), 3);
  });
});
