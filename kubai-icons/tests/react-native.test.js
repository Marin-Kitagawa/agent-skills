// @vitest-environment jsdom
import fs from 'node:fs';
import { act, createElement as h } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { animate, lineIconMarkup, LINE_VARIANTS } from 'kubai-icons/runtime';
import * as layeredIcons from 'kubai-icons';
import * as duoIcons from 'kubai-icons/duotone';
import * as lineIcons from 'kubai-icons/line';
import { KubaiIcon, KubaiMotionArea } from 'kubai-icons-react-native';
import DuoBell from 'kubai-icons-react-native/duotone/icons/bell';
import LayeredBell from 'kubai-icons-react-native/layered/icons/bell';
import LineBell from 'kubai-icons-react-native/line/icons/bell';
import { duoDuration } from '../packages/core/src/duotone.js';
import { duration } from '../packages/react-native/src/create.js';
import { parse } from '../packages/react-native/src/tree.js';
import { DURATION } from '../packages/core/src/motion.js';
import { drawShaped, shapeAt, shapeIcon } from '../packages/style/src/engine.js';
import { matrix, overlaps, pathBox, pathLength, shift } from '../packages/react-native/src/path.js';
import { motion, seen } from './stubs/react-native.js';

// The layered runtime keeps the frame functions it finds when it loads, so what it finds are these,
// which go on to the clock below.
vi.hoisted(() => {
  globalThis.requestAnimationFrame = (f) => globalThis.testFrames.request(f);
  globalThis.cancelAnimationFrame = (n) => globalThis.testFrames.cancel(n);
});
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// A clock the tests move by hand.
let clock = 0, frames = new Map(), id = 0;
beforeEach(() => {
  clock = 0; frames = new Map();
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  vi.spyOn(performance, 'now').mockImplementation(() => clock);
  vi.stubGlobal('testFrames', { request: (f) => { frames.set(++id, f); return id; }, cancel: (n) => frames.delete(n) });
});
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
const step = (ms) => { clock += ms; const due = [...frames.values()]; frames.clear(); for (const f of due) f(clock); };

const all = (lib) => [...new Set(Object.values(lib).filter((v) => v?.markup))];
/** A line icon as `npx kubai-icons-style` keeps it. */
const shaped = (ic, value) => ({ ...ic, markup: '', line: { w: {}, fx: ic.line.fx, ...shapeIcon(ic.name, shapeAt(value)) } });
const attributes = (el) => Object.fromEntries([...el.attributes].map((a) => [a.name, a.value]).sort());
/** Every element below a node, in order, as its name and attributes. */
const flat = (n) => (n.attrs
  ? n.children.flatMap((c) => [[c.tagName, Object.fromEntries(Object.entries(c.attrs).sort())], ...flat(c)])
  : [...n.children].flatMap((c) => [[c.tagName, attributes(c)], ...flat(c)]));

describe('the tree that stands in for the page', () => {
  // Both run the same motion code, so any difference is one of the tree.
  const compare = (icon, options) => {
    const markup = icon.style === 'line' ? lineIconMarkup(icon, options) : icon.markup;
    const page = document.createElement('div');
    page.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg">${markup}</svg>`;
    const svg = page.firstChild, tree = parse(markup);
    // jsdom has no getBBox, and the motion code measures the path data itself without one.
    Object.defineProperty(Object.getPrototypeOf(tree), 'getBBox', { value: undefined, configurable: true, writable: true });
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    const a = animate(svg, icon, options), b = animate(tree, icon, options);
    const same = () => JSON.stringify(flat(tree)) === JSON.stringify(flat(svg));
    if (!same()) return `${icon.name} at rest`;
    const rest = JSON.stringify(flat(svg));
    let moved = false;
    a.hover(true); b.hover(true);
    for (const ms of [40, 150, 300, 400]) { step(ms); moved ||= JSON.stringify(flat(svg)) !== rest; if (!same()) return `${icon.name} ${options?.variant ?? ''} moving in`; }
    a.hover(false); b.hover(false);
    for (const ms of [60, 200, 900]) { step(ms); if (!same()) return `${icon.name} ${options?.variant ?? ''} moving out`; }
    a.destroy(); b.destroy(); frames.clear();
    // A line icon's effect may show in some variants only.
    return moved || icon.style === 'line' ? null : `${icon.name} did not move`;
  };
  const kept = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(parse('')), 'getBBox');
  afterEach(() => Object.defineProperty(Object.getPrototypeOf(parse('')), 'getBBox', kept));

  it('moves every layered icon as the web does', () => {
    expect(all(layeredIcons).map((ic) => compare(ic)).filter(Boolean)).toEqual([]);
  }, 60000);
  it('moves every two-tone icon as the web does', () => {
    expect(all(duoIcons).map((ic) => compare(ic)).filter(Boolean)).toEqual([]);
  }, 60000);
  it('moves every line icon as the web does, each in one of the variants', () => {
    expect(all(lineIcons).map((ic, i) => compare(ic, { variant: LINE_VARIANTS[i % 4], strokeWidth: 2 })).filter(Boolean)).toEqual([]);
  }, 60000);
  it('moves line icons in another shape as the web does', () => {
    // Only the drawing that is compared: `shaped` works out every variant at several strokes. And one
    // shape after the other, as the engine keeps what it has worked out for the last shape only.
    const drawn = (ic, variant, value) => ({ ...ic, markup: drawShaped({ name: ic.name, variant, s: 2, shape: shapeAt(value) }), line: { w: {}, fx: ic.line.fx } });
    const some = all(lineIcons).filter((_, i) => i % 3 === 0);
    expect([100, 50, 84].flatMap((value, k) => some.map((ic, i) => {
      const variant = LINE_VARIANTS[i % 4];
      return i % 3 === k && compare(drawn(ic, variant, value), { variant });
    })).filter(Boolean)).toEqual([]);
  }, 60000);
});

describe('path measuring', () => {
  it('measures lines, curves and arcs', () => {
    expect(pathLength('M0 0H3V4Z')).toBeCloseTo(12, 6);
    expect(pathLength('M1 0A1 1 0 1 1 -1 0A1 1 0 1 1 1 0Z')).toBeCloseTo(2 * Math.PI, 2);
    expect(pathLength('m2 2l3 4')).toBeCloseTo(5, 6);
    expect(pathLength('M0 0Q5 0 10 0T20 0')).toBeCloseTo(20, 6);
  });
  it('finds the box of a curve, not of its handles', () => {
    const box = pathBox('M0 0C0 4 4 4 4 0');
    expect(box[3]).toBeCloseTo(3, 6);
    expect(pathBox('M12 12')).toBe(null);
  });
  it('turns about a point', () => {
    matrix('rotate(90 1 1)').forEach((v, i) => expect(v).toBeCloseTo([0, 1, -1, 0, 2, 0][i], 6));
    expect(matrix('translate(8 8) scale(2) translate(-8 -8)')).toEqual([2, 0, 0, 2, -8, -8]);
  });
});

describe('path moving', () => {
  it('moves absolute commands, and of relative ones only the first', () => {
    expect(shift('M1 2L3 4H5V6A1 1 0 0 1 7 8Z', 1, 10)).toBe('M2 12L4 14H6V16A1 1 0 0 1 8 18Z');
    expect(shift('m1 2l3 4h1z', 1, 10)).toBe('m2 12l3 4h1Z');
    expect(shift('M0 0 1 1', 0, 2)).toBe('M0 2L1 3');
  });
  it('tells pieces that overlap from holes', () => {
    const square = (x, w) => `M${x} ${x}h${w}v${w}h${-w}Z`, turned = (x, w) => `M${x} ${x}v${w}h${w}v${-w}Z`;
    expect(overlaps(square(0, 4))).toBe(false);
    expect(overlaps(square(0, 4) + square(2, 4))).toBe(true);
    expect(overlaps(square(0, 4) + square(5, 4))).toBe(false);
    expect(overlaps(square(0, 4) + turned(1, 2))).toBe(false);
  });
});

describe('kubai-icons-react-native', () => {
  let host, root;
  const show = (el) => act(async () => root.render(el));
  const run = (ms) => act(async () => { step(ms); vi.advanceTimersByTime(ms); });
  const touch = (handlers, { x = 0, y = 0 } = {}) => act(async () => {
    handlers.onTouchStart({ nativeEvent: { pageX: 0, pageY: 0, touches: [{}] } });
    handlers.onTouchMove({ nativeEvent: { pageX: x, pageY: y } });
    handlers.onTouchEnd({ nativeEvent: {} });
    vi.advanceTimersByTime(0);
  });
  beforeEach(() => { host = document.body.appendChild(document.createElement('div')); root = createRoot(host); });
  afterEach(async () => { await act(async () => root.unmount()); host.remove(); });
  const html = () => host.innerHTML;

  it('works its colours out without CSS', async () => {
    await show(h(DuoBell, { color: '#5A76F2' }));
    expect(html()).toContain('#5a76f2');
    expect(html()).toContain('#bdc8fa');
    expect(html()).not.toMatch(/currentColor|color-mix|var\(|__K__|undefined|NaN/);
    await show(h(DuoBell, { color: '#5A76F2', lightColor: 'tomato' }));
    expect(html()).toContain('tomato');
    await show(h(LineBell, { color: '#000', variant: 'solid-tint', background: '#808080' }));
    expect(html()).toContain('#666666');
  });

  it('knows every element the icons are drawn with', () => {
    const known = new Set(['g', 'path', 'defs', 'mask', 'clipPath', 'rect', 'circle', 'ellipse', 'text', 'linearGradient', 'stop']);
    const tags = new Set([...all(layeredIcons).map((ic) => ic.markup.replace(/<filter.*?<\/filter>/g, '')), ...all(duoIcons).map((ic) => ic.markup), ...all(lineIcons).flatMap((ic) => LINE_VARIANTS.map((variant) => lineIconMarkup(ic, { variant })))]
      .flatMap((m) => [...m.matchAll(/<([a-zA-Z]+)/g)].map((x) => x[1])));
    expect([...tags].filter((t) => !known.has(t))).toEqual([]);
  });

  it('cuts the points of sharp line icons where the web does', async () => {
    const icon = shaped(lineIcons.Lock, 100), limit = /stroke-miterlimit="([^"]+)"/.exec(lineIconMarkup(icon))[1];
    await show(h(KubaiIcon, { icon }));
    expect(html()).toContain(`stroke-miterlimit="${limit}"`);
  });

  it('lets a system colour through where it cannot mix it', async () => {
    const system = { semantic: ['label'], toString: () => 'system' };
    await show(h(DuoBell, { color: system }));
    expect(html()).toContain('fill-opacity="0.4"');
  });

  it('keeps the fraction of a size, which react-native-svg cuts off', async () => {
    await show(h(LineBell, { size: 22.5, style: { margin: 4 }, testID: 'icon' }));
    expect(Object.assign({}, ...seen.icon.style)).toEqual({ minWidth: 22.5, minHeight: 22.5, margin: 4 });
    await show(h(LineBell, { size: 22, testID: 'icon' }));
    expect(seen.icon.style).toBeUndefined();
  });

  it('fades an icon in a see-through colour as a whole', async () => {
    await show(h(LineBell, { color: '#00000080', testID: 'icon' }));
    expect(seen.icon.opacity).toBeCloseTo(0.5, 2);
    expect(seen.icon.style).toBeUndefined();
    expect(html()).toContain('#000000');
  });

  it('takes badge colours', async () => {
    const icon = duoIcons.BellPlus;
    await show(h(KubaiIcon, { icon, badgeColor: 'semantic' }));
    expect(html()).toContain(icon.tone);
    await show(h(KubaiIcon, { icon, badgeColor: '#123456' }));
    expect(html()).toContain('#123456');
  });

  it('is decoration until it has a label', async () => {
    await show(h(LineBell, { testID: 'icon' }));
    expect(seen.icon).toMatchObject({ accessible: false, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' });
    await show(h(LineBell, { testID: 'icon', accessibilityLabel: 'Alerts' }));
    expect(seen.icon).toMatchObject({ accessible: true, accessibilityRole: 'image', accessibilityLabel: 'Alerts' });
    expect(seen.icon.accessibilityElementsHidden).toBeUndefined();
  });

  it('waits as long as the core plays a two-tone motion', () => {
    for (const icon of all(duoIcons)) expect(duration(icon), icon.name).toBe(duoDuration(icon));
  });

  it('plays on a tap and comes back to rest', async () => {
    await show(h(DuoBell, { testID: 'icon' }));
    const rest = html();
    await touch(seen.icon);
    await run(100);
    expect(html()).not.toBe(rest);
    await run(duoDuration(duoIcons.Bell));
    await run(200);
    await run(400);
    expect(html().replace(/ transform="[^"]*"/g, '')).toBe(rest.replace(/ transform="[^"]*"/g, ''));
    for (const m of host.querySelector('g[transform] > g').getAttribute('transform').match(/-?[\d.e-]+/g).map(Number).map((v, i) => v - [1, 0, 0, 1, 0, 0][i])) expect(m).toBeCloseTo(0, 6);
  });

  it('takes a scroll or a cancelled touch for no tap', async () => {
    await show(h(LineBell, { testID: 'icon' }));
    const rest = html();
    await touch(seen.icon, { y: 30 });
    await run(100);
    expect(html()).toBe(rest);
    await act(async () => {
      seen.icon.onTouchStart({ nativeEvent: { pageX: 0, pageY: 0, touches: [{}] } });
      seen.icon.onTouchCancel({ nativeEvent: {} });
      seen.icon.onTouchEnd({ nativeEvent: {} });
    });
    await run(100);
    expect(html()).toBe(rest);
  });

  it('plays with the area round it, which can be turned off', async () => {
    const at = (enabled, onTouchEnd) => h(KubaiMotionArea, { testID: 'area', enabled, onTouchEnd }, h(LineBell, { testID: 'icon' }));
    const ended = vi.fn();
    await show(at(false, ended));
    const rest = html();
    expect(seen.icon.onTouchStart).toBeUndefined();
    await touch(seen.area);
    await run(100);
    expect(html()).toBe(rest);
    expect(ended).toHaveBeenCalledOnce();
    await show(at(true, ended));
    await touch(seen.area);
    await run(100);
    expect(html()).not.toBe(rest);
  });

  it('follows `active`, and plays once when `trigger` changes', async () => {
    await show(h(DuoBell, { active: false, testID: 'icon' }));
    const rest = html();
    expect(seen.icon.onTouchStart).toBeUndefined();
    await show(h(DuoBell, { active: true, testID: 'icon' }));
    await run(100);
    expect(html()).not.toBe(rest);

    await show(h(LineBell, { key: 'b', trigger: 1 }));
    const still = html();
    await run(100);
    expect(html()).toBe(still);
    await show(h(LineBell, { key: 'b', trigger: 2 }));
    await act(async () => { vi.advanceTimersByTime(0); });
    await run(100);
    expect(html()).not.toBe(still);
  });

  it('keeps a motion going through a new render, and draws it in the new colour', async () => {
    await show(h(LineBell, { active: true, color: '#111111' }));
    await run(100);
    const moving = html();
    await show(h(LineBell, { active: true, color: '#222222' }));
    expect(html()).toBe(moving.replaceAll('#111111', '#222222'));
  });

  it('follows the setting to reduce motion', async () => {
    await show(h(LineBell, { testID: 'icon' }));
    for (const f of motion.listeners) f(true);
    const rest = html();
    await touch(seen.icon);
    await run(100);
    expect(html()).toBe(rest);
    for (const f of motion.listeners) f(false);
  });

  it('ends a repeating motion when the setting comes on while it plays', async () => {
    const icon = lineIcons.Wifi;
    expect(JSON.stringify(icon.line.fx)).toContain('variable');
    await show(h(KubaiIcon, { icon, active: true }));
    await run(300);
    for (const f of motion.listeners) f(true);
    await show(h(KubaiIcon, { icon, active: false }));
    for (let i = 0; i < 20 && frames.size; i++) await run(100);
    expect(frames.size).toBe(0);
    for (const f of motion.listeners) f(false);
  });

  it('draws every layered icon without filters, in colours it has worked out', async () => {
    const wrong = [];
    for (const variant of ['color', 'soft']) {
      for (const icon of all(layeredIcons)) {
        const out = renderToStaticMarkup(h(KubaiIcon, { icon, color: '#5A76F2', variant }));
        if (/filter|currentColor|color-mix|var\(|__K__|undefined|NaN/.test(out)) wrong.push(icon.name);
        const ids = [...out.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]), used = [...out.matchAll(/url\(#([^)]+)\)/g)].map((m) => m[1]);
        if (new Set(ids).size !== ids.length || used.some((id) => !ids.includes(id))) wrong.push(`${icon.name} ids`);
      }
    }
    expect(wrong).toEqual([]);
  }, 60000);

  it('gives a layered icon room to move past its frame, and keeps its size in the layout', async () => {
    await show(h(LayeredBell, { size: 31, testID: 'icon', style: { margin: 4 }, opacity: 0.5 }));
    expect(Object.assign({}, ...seen.icon.style)).toEqual({ width: 31, height: 31, margin: 4 });
    expect(seen.icon.opacity).toBeUndefined();
    const svg = host.querySelector('svg');
    expect(['width', 'height', 'viewBox'].map((k) => svg.getAttribute(k))).toEqual(['39', '39', '-4 -7 39 39']);
  });

  it('puts the shadow of a layered icon below it and the light on top', async () => {
    await show(h(LayeredBell, { color: '#5A76F2' }));
    const group = [...host.querySelectorAll('g')].find((g) => g.firstChild.getAttribute('fill-opacity') === '0.0503' || Number(g.firstChild.getAttribute('fill-opacity')) < 0.06 && g.firstChild.tagName === 'path');
    const [first, ...rest] = [...group.children];
    expect(first.getAttribute('transform')).toBe('matrix(1 0 0 1 0 2)');
    expect(rest.slice(0, 3).map((n) => n.getAttribute('stroke-width'))).toEqual(['2', '4', '7']);
    const lit = rest[3].lastChild;
    expect(lit.children[0].getAttribute('fill-rule')).toBe('evenodd');
    expect(lit.children[0].getAttribute('fill')).toBe('#ffffff');
  });

  it('plays a layered icon on a tap and comes back to rest', async () => {
    await show(h(LayeredBell, { testID: 'icon' }));
    const rest = html();
    await touch(seen.icon);
    await run(100);
    expect(html()).not.toBe(rest);
    await run(DURATION);
    await run(500);
    await run(500);
    expect(html()).toBe(rest);
    expect(duration(layeredIcons.Bell)).toBe(DURATION);
  });

  it('turns a layered icon with two states over with `active`', async () => {
    const icon = layeredIcons.Bookmark, at = (active) => h(KubaiIcon, { icon, active });
    await show(at(false));
    const off = html();
    await show(at(true));
    await run(0);
    await run(1000);
    const on = html();
    expect(on).not.toBe(off);
    await show(h('i'));
    await show(h(KubaiIcon, { icon }));
    expect(html()).toBe(off);
  });

  it('has a module, an export and a type for every icon', () => {
    for (const [style, lib] of [['layered', layeredIcons], ['duotone', duoIcons], ['line', lineIcons]]) {
      const dir = `packages/react-native/dist/${style}`, js = fs.readFileSync(`${dir}/index.js`, 'utf8'), types = fs.readFileSync(`${dir}/index.d.ts`, 'utf8');
      const names = Object.entries(lib).filter(([, v]) => v?.markup).map(([k]) => k);
      expect(fs.readdirSync(`${dir}/icons`)).toHaveLength(names.length);
      expect(names.filter((n) => !js.includes(`default as ${n},`) || !types.includes(`const ${n}:`))).toEqual([]);
    }
  });
});
