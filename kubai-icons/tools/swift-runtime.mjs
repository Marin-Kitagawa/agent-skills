// The layered icons' motion for the Swift package: every icon definition, the badge and slash
// composition, the markup parser and a controller, bundled into one script that
// JavaScriptCore runs. The Swift package draws the markup itself; this script only moves it.
//
// The controller is runtime.js's animate() with time passed in, so a frame is a pure step:
//   KubaiMotion.create(name, markup, active) -> id
//   KubaiMotion.hover(id, on, t, reduced) / .state(id, active, t, reduced) / .frame(id, t)
//   KubaiMotion.still(id, progress)
// Each returns the attributes that changed since the last call, as JSON:
//   { running, changes: [[elementIndex, attribute, value or null], ...] }
// where elementIndex counts elements (not text) in document order, as the Swift parser does.
import path from 'node:path';
import { build } from 'esbuild';

/** The script, from the build's composed icon list and badge map (tools/registry.mjs). */
export async function swiftRuntime({ root, icons, badges }) {
  const src = (p) => JSON.stringify(path.join(root, p));
  const imports = new Map();
  const ref = (file) => {
    if (!imports.has(file)) imports.set(file, `d${imports.size}`);
    return imports.get(file);
  };
  const slash = ref('badges/_slash.js');
  const entries = icons.map((ic) => {
    const base = ref(ic.file);
    if (!ic.base) return `${JSON.stringify(ic.name)}:()=>${base}`;
    if (ic.badge === 'off') return `${JSON.stringify(ic.name)}:()=>withSlash(${base},${slash})`;
    return `${JSON.stringify(ic.name)}:()=>withBadge(${base},${ref(badges.get(ic.badge).file)})`;
  });
  const contents = `
import { withBadge, withSlash } from ${src('packages/core/src/compose.js')};
import { parse } from ${src('packages/core/src/render.js')};
import { interp, EASE, DURATION, PHASE } from ${src('packages/core/src/motion.js')};
${[...imports].map(([file, id]) => `import ${id} from ${src(file)};`).join('\n')}

const R = {
${entries.join(',\n')}
};

const els = (tree) => { const out = []; const walk = (n) => { for (const c of n.children) if (typeof c !== 'string') { out.push(c); walk(c); } }; walk(tree); return out; };
const instances = new Map();
let next = 1;

function create(name, markup, active) {
  const make = R[name];
  if (!make) return 0;
  const def = make(), tree = parse(markup), list = els(tree), E = {};
  for (const el of list) { const n = el.getAttribute('data-n'); if (n) E[n] = el; }
  // As runtime.js: an outlined path's mask copy, and the stroke under each outlined fill.
  const clips = [], unders = [];
  for (const el of list) {
    const m = (el.getAttribute('mask') || '').match(/url\\(#([^)]+)\\)/);
    if (!m) continue;
    const mask = list.find((x) => x.tag === 'mask' && x.getAttribute('id') === m[1]);
    const shape = mask && els(mask).find((x) => x.tag === 'path');
    if (shape && shape.getAttribute('d') === el.getAttribute('d')) clips.push([el, shape]);
  }
  for (const under of list) {
    const i = under.getAttribute('data-under');
    if (i === null) continue;
    const fill = list.find((x) => x.getAttribute('data-over') === i);
    if (fill) unders.push([fill, under]);
  }
  const s = active ? { active: true } : {};
  const inst = { def, list, E, clips, unders, s, on: false, cur: def.target(false, s), anim: null, last: list.map((el) => new Map(el.attrs)) };
  const id = next++;
  instances.set(id, inst);
  if (active) { inst.cur = def.target(false, s); paint(inst); }
  return id;
}

function paint(inst, phase) {
  globalThis[PHASE] = phase;
  try { inst.def.draw(inst.cur, inst.E, {}); } finally { globalThis[PHASE] = undefined; }
  for (const [el, shape] of inst.clips) {
    const d = el.getAttribute('d');
    if (d && shape.getAttribute('d') !== d) shape.setAttribute('d', d);
  }
  for (const [fill, under] of inst.unders) {
    for (const a of ['d', 'transform']) {
      const v = fill.getAttribute(a);
      if (v === under.getAttribute(a)) continue;
      if (v === null) under.removeAttribute(a); else under.setAttribute(a, v);
    }
  }
}

function changes(inst) {
  const out = [];
  inst.list.forEach((el, i) => {
    const before = inst.last[i];
    for (const [k, v] of el.attrs) if (before.get(k) !== v) out.push([i, k, v]);
    for (const k of before.keys()) if (!el.attrs.has(k)) out.push([i, k, null]);
    if (out.length && out[out.length - 1][0] === i) inst.last[i] = new Map(el.attrs);
  });
  return JSON.stringify({ running: Boolean(inst.anim), changes: out });
}

function step(inst, t) {
  const a = inst.anim;
  if (!a) return;
  const k = Math.min(1, Math.max(0, (t - a.t0) / DURATION)), e = EASE(k);
  inst.cur = interp(a.from, a.to, e);
  paint(inst, { out: !inst.on, e });
  if (k >= 1) inst.anim = null;
}

function go(inst, t, instant) {
  const to = inst.def.target(inst.on, inst.s);
  if (instant) { inst.cur = to; inst.anim = null; paint(inst); return; }
  inst.anim = { from: inst.cur, to, t0: t };
  step(inst, t);
}

globalThis.KubaiMotion = {
  names: () => JSON.stringify(Object.keys(R)),
  create,
  destroy: (id) => { instances.delete(id); },
  frame(id, t) { const inst = instances.get(id); if (!inst) return '{"running":false,"changes":[]}'; step(inst, t); return changes(inst); },
  hover(id, on, t, reduced) {
    const inst = instances.get(id);
    if (!inst) return '{"running":false,"changes":[]}';
    step(inst, t);
    if (Boolean(on) !== inst.on) { inst.on = Boolean(on); go(inst, t, reduced); }
    return changes(inst);
  },
  state(id, active, t, reduced) {
    const inst = instances.get(id);
    if (!inst) return '{"running":false,"changes":[]}';
    step(inst, t);
    inst.s = { ...inst.s, active: Boolean(active) };
    go(inst, t, reduced);
    return changes(inst);
  },
  still(id, progress) {
    const inst = instances.get(id);
    if (!inst) return '{"running":false,"changes":[]}';
    inst.anim = null;
    inst.cur = interp(inst.def.target(false, inst.s), inst.def.target(true, inst.s), progress);
    paint(inst);
    return changes(inst);
  }
};
`;
  const out = await build({ stdin: { contents, resolveDir: root, sourcefile: 'swift-layered-motion.js' }, bundle: true, format: 'iife', minify: true, write: false, target: 'es2020', logLevel: 'silent' });
  return out.outputFiles[0].text;
}
