#!/usr/bin/env node
// Builds every package from the icon sources:
//   packages/core/dist     kubai-icons: one ES module per icon, the runtime, the element
//   packages/react/dist    kubai-icons-react: one component per icon
//   packages/vue/dist      kubai-icons-vue: one component per icon
//   packages/svelte/dist   kubai-icons-svelte: one Svelte component per icon
//   packages/solid/dist    kubai-icons-solid: one component per icon
//   packages/react-native/dist  kubai-icons-react-native: one component per icon, in layered/, duotone/ and line/
//   packages/static        kubai-icons-static: standalone SVG files and metadata
//   packages/style/dist    kubai-icons-style: the command that redraws line icons, and its engine
//   packages/flutter       kubai_icons: the Flutter package's icon constants and catalogue
//   site/public/data       chunks the docs site loads
// Each package also carries the two-tone style (icons-duotone/) under a duotone/ path, and the
// line style (icons-line/) under a line/ path.
//
//   node tools/build.mjs [--only core,react,vue,svelte,solid,react-native,static,style,swift,flutter,site]
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { build, transform } from 'esbuild';
import { loadIcons, categories, root, releases, styleReleases, sinceMap, latestNames, compareVersions } from './registry.mjs';
import { validate } from './validate.mjs';
import { renderInner, renderSVG, VIEWBOX } from '../packages/core/src/render.js';
import { palette } from '../packages/core/src/color.js';
import { duoMarkup } from '../packages/core/src/duotone.js';
import { lineStill } from '../packages/core/src/line.js';
import { ENGINE_VERSION } from '../styles/line/styles.mjs';
import { writeSwift } from './swift.mjs';
import { swiftRuntime } from './swift-runtime.mjs';
import { writeFlutter } from './flutter.mjs';
import { lineStrokes, packStrokes, shapeStrokes } from './sketch-strokes.mjs';

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const targets = new Set((opt('--only') || 'core,react,vue,svelte,solid,react-native,static,style,swift,flutter,site').split(','));
const t0 = Date.now();

// --lenient builds what it can and lists what it left out, for local work in progress.
const lenient = args.includes('--lenient');
const loaded = await loadIcons({ strict: !lenient });
const { badges } = loaded;
let icons = loaded.icons;
const problems = validate(icons, badges);
if (problems.length && !lenient) {
  console.error(problems.join('\n'));
  process.exit(1);
}
if (lenient) {
  const bad = new Set([...loaded.failures.map((x) => x.name), ...problems.map((p) => p.split(/[ :]/)[0].replace(/^icons\//, '').replace(/\.js$/, ''))]);
  for (const x of loaded.failures) console.warn(`skipped ${x.name}: ${x.error}`);
  for (const p of problems) console.warn(`skipped: ${p}`);
  icons = icons.filter((ic) => !bad.has(ic.name) && !bad.has(ic.base));
}

const camel = (s) => s.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
const pascal = (s) => camel(s).replace(/^[a-z]/, (c) => c.toUpperCase());
const rel = (from, to) => { const r = path.relative(from, to).split(path.sep).join('/'); return r.startsWith('.') ? r : `./${r}`; };
const write = (file, text) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, text); };
const clean = (dir) => fs.rmSync(dir, { recursive: true, force: true });

// ---------- Render ----------
const HAN = /\p{Script=Han}/u;
const publicCategories = categories.map(({ zh, ...c }) => c);
// Published definitions carry English metadata only.
const englishOnly = (source) => source
  .replace(/^\s*zh:\s*(['"`]).*\1,?\n/m, '')
  .replace(/^(\s*tags:\s*\[)(.*)\]/m, (_, open, list) => `${open}${list.split(',').filter((t) => !HAN.test(t)).join(',')}]`);
const built = icons.map((ic) => ({ ic, markup: renderInner(ic, { k: '__K__', paint: 'css', names: true }) }));
// The release each icon first shipped in; a badged version shares its base's. Icons not yet
// released have none.
const since = sinceMap();
const meta = icons.map((ic) => ({
  name: ic.name, category: ic.category, tags: (ic.tags || []).filter((t) => !HAN.test(t)),
  ...(ic.base ? { base: ic.base, badge: ic.badge } : {}),
  ...(ic.tap ? { tap: true } : {}),
  ...(ic.by ? { by: ic.by } : {}),
  ...(since.has(ic.base ?? ic.name) ? { since: since.get(ic.base ?? ic.name) } : {})
}));
// ---------- Two-tone ----------
// Plain layer data imported from the kubai-duotone skill (tools/duotone-import.mjs). Names
// follow the layered library where the object is the same, so an icon switches style by its
// import path; such an icon takes its category and search words from the layered one.
const DUO_MARKS = ['plus', 'minus', 'check', 'x', 'sparkle', 'off'];
const DUO_TONES = { plus: '#16A34A', check: '#16A34A', minus: '#DC2626', x: '#DC2626', sparkle: '#7C3AED' };
const duoDir = path.join(root, 'icons-duotone');
const duoDefs = fs.existsSync(duoDir) ? fs.readdirSync(duoDir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(fs.readFileSync(path.join(duoDir, f), 'utf8'))) : [];
const duoNames = new Set(duoDefs.map((d) => d.name));
const duo = duoDefs.map((d) => {
  const twin = icons.find((ic) => ic.name === d.name);
  const cut = d.name.lastIndexOf('-'), mark = d.name.slice(cut + 1), base = d.name.slice(0, cut);
  const badge = twin?.base ? { base: twin.base, badge: twin.badge } : DUO_MARKS.includes(mark) && duoNames.has(base) ? { base, badge: mark } : {};
  const category = twin?.category ?? d.category, tags = (twin?.tags ?? d.tags ?? []).filter((t) => !HAN.test(t));
  if (!categories.some((c) => c.id === category)) throw new Error(`icons-duotone/${d.name}.json: unknown category "${category}"`);
  // A badge drawn as its own layer takes the semantic colour of its mark (badgeColor="semantic"),
  // as the layered badges do; a slash keeps the icon's colour there too.
  const tone = badge.badge && d.layers.some((l) => l.part === 'badge') ? DUO_TONES[badge.badge] : undefined;
  return { def: d, tone, markup: duoMarkup(d), meta: { name: d.name, category, tags, ...badge, ...(twin ? {} : { only: true }) } };
});
const duoMeta = duo.map((x) => x.meta);
const duoModule = (x, kit) => `import{duo as i}from'${kit}';export default/*@__PURE__*/i(${JSON.stringify(x.def.name)},${JSON.stringify(x.markup)},${JSON.stringify(x.def.moves)}${x.def.ms || x.tone ? `,${x.def.ms || 0}` : ''}${x.tone ? `,${JSON.stringify(x.tone)}` : ''});\n`;
console.log(`${duo.length} two-tone icons (${duo.filter((x) => x.meta.only).length} only in this style)`);

// ---------- Line ----------
// Layer data imported from the kubai-line skill (tools/line-import.mjs): each icon keeps its
// layers at strokes 1.5, 2 and 2.5, and the runtime draws any stroke and variant from them.
// Names follow the layered library where the object is the same; the category and search
// words come with each file.
const lineDir = path.join(root, 'icons-line');
const lineDefs = fs.existsSync(lineDir) ? fs.readdirSync(lineDir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(fs.readFileSync(path.join(lineDir, f), 'utf8'))) : [];
const layeredNames = new Set(icons.map((ic) => ic.name));
// A badged, slashed or framed line icon names its base (icons-line/*.json `base`, from the skill),
// as the layered and two-tone ones do, so the detail panel lists it among the base's variants.
const lineIcons = lineDefs.map((d) => {
  if (!categories.some((c) => c.id === d.category)) throw new Error(`icons-line/${d.name}.json: unknown category "${d.category}"`);
  const { name, w, fx, enter, tone } = d;  // base and badge go to the site's metadata only
  const badge = d.base ? { base: d.base, badge: d.badge } : {};
  return { def: { name, w, fx, ...(enter ? { enter } : {}), ...(tone ? { tone } : {}) }, meta: { name, category: d.category, tags: (d.tags || []).filter((t) => !HAN.test(t)), ...badge, ...(d.by ? { by: d.by } : {}), ...(layeredNames.has(name) ? {} : { only: true }) } };
});
const lineMeta = lineIcons.map((x) => x.meta);
const lineModule = (x, kit) => `import{line as i}from'${kit}';export default/*@__PURE__*/i(${JSON.stringify(x.def.name)},${JSON.stringify(x.def)});\n`;
console.log(`${lineIcons.length} line icons (${lineIcons.filter((x) => x.meta.only).length} only in this style)`);

const version = JSON.parse(fs.readFileSync(path.join(root, 'packages/core/package.json'), 'utf8')).version;
console.log(`${icons.length} icons (${icons.filter((i) => !i.base).length} bases) rendered in ${Date.now() - t0}ms`);

// ---------- kubai-icons ----------
const core = path.join(root, 'packages/core');
if (targets.has('core') || targets.has('site')) {
  const src = path.join(core, 'src');
  const dist = path.join(core, 'dist');
  clean(dist);
  clean(path.join(core, '.gen'));
  const min = async (code) => (await transform(code, { minify: true, format: 'esm', target: 'es2020', legalComments: 'none' })).code;
  const read = (f) => fs.readFileSync(f, 'utf8');
  // The runtime and authoring kit, one file each, so every icon shares the same few files.
  for (const n of ['kit', 'compose', 'icon', 'color', 'motion', 'duotone', 'line', 'line-motion', 'runtime', 'element']) write(path.join(dist, `${n}.js`), await min(read(path.join(src, `${n}.js`))));
  write(path.join(dist, 'api.js'), await min(read(path.join(src, 'index.js'))));
  // Icon and badge definitions, with their kit imports pointed at dist/kit.js.
  const relink = (code, up) => code.replace(/(['"])(?:\.\.\/)+packages\/core\/src\/([a-z]+)\.js\1/g, (_, q, n) => `${q}${'../'.repeat(up)}${n}.js${q}`);
  for (const n of fs.readdirSync(path.join(root, 'icons')).filter((f) => f.endsWith('.js'))) write(path.join(dist, 'defs', n), await min(relink(englishOnly(read(path.join(root, 'icons', n))), 1)));
  for (const n of fs.readdirSync(path.join(root, 'badges')).filter((f) => f.endsWith('.js'))) write(path.join(dist, 'defs', 'badges', n), await min(relink(englishOnly(read(path.join(root, 'badges', n))), 2)));
  for (const { ic, markup } of built) {
    const base = `../defs/${path.basename(ic.file)}`;
    let def;
    if (!ic.base) def = `import d from'${base}';`;
    else if (ic.badge === 'off') def = `import b from'${base}';import s from'../defs/badges/_slash.js';import{withSlash as w}from'../compose.js';const d=w(b,s);`;
    else def = `import b from'${base}';import g from'../defs/badges/${path.basename(badges.get(ic.badge).file)}';import{withBadge as w}from'../compose.js';const d=w(b,g);`;
    write(path.join(dist, 'icons', `${ic.name}.js`), `${def}import{icon as i}from'../icon.js';export default/*@__PURE__*/i(${JSON.stringify(ic.name)},${JSON.stringify(markup)},d.target,d.draw,${ic.tap ? 1 : 0}${ic.tone ? `,${JSON.stringify(ic.tone)}` : ''});\n`);
  }
  write(path.join(dist, 'index.js'), `export*from'./api.js';\n${icons.map((ic) => `export{default as ${pascal(ic.name)}}from'./icons/${ic.name}.js';`).join('\n')}\n`);
  write(path.join(dist, 'dynamic.js'), `// Loads an icon by name; each icon stays its own chunk.\nconst l={\n${icons.map((ic) => `${JSON.stringify(ic.name)}:()=>import('./icons/${ic.name}.js'),`).join('\n')}\n};\nexport const names=Object.keys(l);\nexport function loadIcon(n){return Object.hasOwn(l,n)?l[n]().then((m)=>m.default):Promise.reject(new Error('Unknown icon: '+n));}\n`);
  // The element and icons again for a <script> tag on a CDN. A browser finds each import only
  // after downloading the file before it, so the shared code is merged into one file and each
  // icon into one more. Icon files import the shared code back from the element, already loaded.
  const cdn = { bundle: true, format: 'esm', minify: true, target: 'es2020', legalComments: 'none', logLevel: 'warning' };
  await build({ ...cdn, outfile: path.join(dist, 'cdn/element.js'), stdin: { resolveDir: src, contents: `export{KubaiIconElement}from'./element.js';export*from'./kit.js';export{withBadge,withSlash}from'./compose.js';export{icon}from'./icon.js';export{duo}from'./duotone.js';export{line}from'./line.js';` } });
  const shared = { name: 'shared-runtime', setup: (b) => b.onResolve({ filter: /^(\.\.\/)+(kit|compose|icon)\.js$/ }, () => ({ path: '../element.js', external: true })) };
  await build({ ...cdn, outdir: path.join(dist, 'cdn/icons'), entryPoints: built.map(({ ic }) => path.join(dist, 'icons', `${ic.name}.js`)), plugins: [shared] });
  // Two-tone: kubai-icons/duotone, the same API with the two-tone icons.
  for (const x of duo) write(path.join(dist, 'duotone', 'icons', `${x.def.name}.js`), duoModule(x, '../../duotone.js'));
  write(path.join(dist, 'duotone', 'index.js'), `export*from'../api.js';\n${duo.map((x) => `export{default as ${pascal(x.def.name)}}from'./icons/${x.def.name}.js';`).join('\n')}\n`);
  write(path.join(dist, 'duotone', 'dynamic.js'), `// Loads a two-tone icon by name; each icon stays its own chunk.\nconst l={\n${duo.map((x) => `${JSON.stringify(x.def.name)}:()=>import('./icons/${x.def.name}.js'),`).join('\n')}\n};\nexport const names=Object.keys(l);\nexport function loadIcon(n){return Object.hasOwn(l,n)?l[n]().then((m)=>m.default):Promise.reject(new Error('Unknown icon: '+n));}\n`);
  write(path.join(dist, 'duotone', 'icons.json'), JSON.stringify(duoMeta));
  const duoShared = { name: 'shared-duotone', setup: (b) => b.onResolve({ filter: /^(\.\.\/)+duotone\.js$/ }, () => ({ path: '../../element.js', external: true })) };
  await build({ ...cdn, outdir: path.join(dist, 'cdn/duotone/icons'), entryPoints: duo.map((x) => path.join(dist, 'duotone', 'icons', `${x.def.name}.js`)), plugins: [duoShared] });
  // Line: kubai-icons/line, the same API with the line icons.
  for (const x of lineIcons) write(path.join(dist, 'line', 'icons', `${x.def.name}.js`), lineModule(x, '../../line.js'));
  write(path.join(dist, 'line', 'index.js'), `export*from'../api.js';\n${lineIcons.map((x) => `export{default as ${pascal(x.def.name)}}from'./icons/${x.def.name}.js';`).join('\n')}\n`);
  write(path.join(dist, 'line', 'dynamic.js'), `// Loads a line icon by name; each icon stays its own chunk.\nconst l={\n${lineIcons.map((x) => `${JSON.stringify(x.def.name)}:()=>import('./icons/${x.def.name}.js'),`).join('\n')}\n};\nexport const names=Object.keys(l);\nexport function loadIcon(n){return Object.hasOwn(l,n)?l[n]().then((m)=>m.default):Promise.reject(new Error('Unknown icon: '+n));}\n`);
  write(path.join(dist, 'line', 'icons.json'), JSON.stringify(lineMeta));
  const lineShared = { name: 'shared-line', setup: (b) => b.onResolve({ filter: /^(\.\.\/)+line\.js$/ }, () => ({ path: '../../element.js', external: true })) };
  await build({ ...cdn, outdir: path.join(dist, 'cdn/line/icons'), entryPoints: lineIcons.map((x) => path.join(dist, 'line', 'icons', `${x.def.name}.js`)), plugins: [lineShared] });
  write(path.join(dist, 'icons.json'), JSON.stringify(meta));
  write(path.join(dist, 'categories.json'), JSON.stringify(publicCategories));
  const iconType = `import type { KubaiIconData } from './types.js';\n`;
  write(path.join(dist, 'types.d.ts'), fs.readFileSync(path.join(core, 'types/types.d.ts'), 'utf8'));
  write(path.join(dist, 'index.d.ts'), `${iconType}export * from './types.js';\n${fs.readFileSync(path.join(core, 'types/api.d.ts'), 'utf8')}\n${icons.map((ic) => `/** ${ic.name} (${ic.category}) */\nexport declare const ${pascal(ic.name)}: KubaiIconData;`).join('\n')}\n`);
  write(path.join(dist, 'dynamic.d.ts'), `import type { KubaiIconData } from './types.js';\nexport type IconName =\n${icons.map((ic) => `  | ${JSON.stringify(ic.name)}`).join('\n')};\nexport declare const names: IconName[];\nexport declare function loadIcon(name: IconName | (string & {})): Promise<KubaiIconData>;\n`);
  write(path.join(dist, 'runtime.d.ts'), `export * from './types.js';\n${fs.readFileSync(path.join(core, 'types/runtime.d.ts'), 'utf8')}`);
  write(path.join(dist, 'element.d.ts'), `export declare class KubaiIconElement extends HTMLElement {}\n`);
  write(path.join(dist, 'icon.d.ts'), `export * from './types.js';\n`);
  write(path.join(dist, 'color.d.ts'), `export declare const VARIANTS: Record<'color' | 'soft', Record<string, string>>;\n`);
  write(path.join(dist, 'icons', 'index.d.ts'), '');
  // Every icon module has the same type, so one declaration serves them all and installs stay small.
  write(path.join(dist, 'icon-module.d.ts'), `import type { KubaiIconData } from './types.js';\ndeclare const icon: KubaiIconData;\nexport default icon;\n`);
  write(path.join(dist, 'api.d.ts'), `${iconType}export * from './types.js';\n${fs.readFileSync(path.join(core, 'types/api.d.ts'), 'utf8')}`);
  write(path.join(dist, 'duotone', 'index.d.ts'), `import type { KubaiIconData } from '../types.js';\nexport * from '../api.js';\n${duo.map((x) => `/** ${x.def.name} (two-tone) */\nexport declare const ${pascal(x.def.name)}: KubaiIconData;`).join('\n')}\n`);
  write(path.join(dist, 'duotone', 'dynamic.d.ts'), `import type { KubaiIconData } from '../types.js';\nexport type IconName =\n${duo.map((x) => `  | ${JSON.stringify(x.def.name)}`).join('\n')};\nexport declare const names: IconName[];\nexport declare function loadIcon(name: IconName | (string & {})): Promise<KubaiIconData>;\n`);
  write(path.join(dist, 'line', 'index.d.ts'), `import type { KubaiIconData } from '../types.js';\nexport * from '../api.js';\n${lineIcons.map((x) => `/** ${x.def.name} (line) */\nexport declare const ${pascal(x.def.name)}: KubaiIconData;`).join('\n')}\n`);
  write(path.join(dist, 'line', 'dynamic.d.ts'), `import type { KubaiIconData } from '../types.js';\nexport type IconName =\n${lineIcons.map((x) => `  | ${JSON.stringify(x.def.name)}`).join('\n')};\nexport declare const names: IconName[];\nexport declare function loadIcon(name: IconName | (string & {})): Promise<KubaiIconData>;\n`);
  console.log(`kubai-icons → packages/core/dist (and duotone/, line/)`);
}

// ---------- Framework components ----------
for (const fw of ['react', 'vue', 'solid']) {
  if (!targets.has(fw)) continue;
  const solid = fw === 'solid';
  const pkg = path.join(root, 'packages', fw);
  const src = path.join(pkg, 'src');
  const dist = path.join(pkg, 'dist');
  clean(dist);
  let compile;
  if (solid) {
    const { transformSync } = await import('@babel/core');
    const { default: preset } = await import('babel-preset-solid');
    compile = (source, filename, generate) => transformSync(source, {
      filename, configFile: false, babelrc: false,
      presets: [[preset, { generate, hydratable: true }]]
    }).code;
    const source = fs.readFileSync(path.join(src, 'create.jsx'), 'utf8');
    write(path.join(dist, 'create.js'), `export * from '#create';\n`);
    // The JSX source serves the "solid" condition, so the app's own compiler matches its runtime.
    write(path.join(dist, 'create.jsx'), source);
    write(path.join(dist, 'create.dom.js'), compile(source, 'create.jsx', 'dom'));
    write(path.join(dist, 'create.ssr.js'), compile(source, 'create.jsx', 'ssr'));
    fs.copyFileSync(path.join(src, 'create.d.ts'), path.join(dist, 'create.d.ts'));
  } else {
    fs.cpSync(src, dist, { recursive: true });
  }
  const dynamicSource = fs.readFileSync(path.join(pkg, solid ? 'dynamic.template.jsx' : 'dynamic.template.js'), 'utf8');
  const dynamicTypes = fs.readFileSync(path.join(src, 'dynamic.d.ts'), 'utf8');
  function writeDynamic(style = '') {
    const out = path.join(dist, style);
    const imports = (source) => style
      ? source.replace("'kubai-icons/dynamic'", `'kubai-icons/${style}/dynamic'`).replace("'./create.js'", "'../create.js'")
      : source;
    if (solid) {
      write(path.join(out, 'dynamic.jsx'), imports(dynamicSource));
      for (const generate of ['dom', 'ssr']) {
        write(path.join(out, `dynamic.${generate}.js`), compile(imports(dynamicSource), 'dynamic.jsx', generate));
      }
    } else {
      write(path.join(out, 'dynamic.js'), imports(dynamicSource));
    }
    write(path.join(out, 'dynamic.d.ts'), imports(dynamicTypes));
  }
  for (const ic of icons) {
    const P = pascal(ic.name);
    // React components hold motion state, so each one is a client module for React Server Components.
    write(path.join(dist, 'icons', `${ic.name}.js`), `${fw === 'react' ? "'use client';\n" : ''}import data from 'kubai-icons/icons/${ic.name}';\nimport { createKubaiIcon } from '../create.js';\nexport default /* @__PURE__ */ createKubaiIcon('${P}', data);\n`);
  }
  write(path.join(dist, 'icon-module.d.ts'), `import type { KubaiIconComponent } from './create.js';\ndeclare const icon: KubaiIconComponent;\nexport default icon;\n`);
  const lines = icons.map((ic) => { const P = pascal(ic.name); return `export { default as ${P}, default as ${P}Icon } from './icons/${ic.name}.js';`; });
  write(path.join(dist, 'index.js'), `export { createKubaiIcon, KubaiIcon } from './create.js';\nexport { setVariant, VARIANTS } from 'kubai-icons/runtime';\n${lines.join('\n')}\n`);
  write(path.join(dist, 'index.d.ts'), `export * from './create.js';\nexport { setVariant, VARIANTS } from 'kubai-icons/runtime';\nimport type { KubaiIconComponent } from './create.js';\n${icons.map((ic) => { const P = pascal(ic.name); return `/** ${ic.name} */\nexport declare const ${P}: KubaiIconComponent;\nexport declare const ${P}Icon: KubaiIconComponent;`; }).join('\n')}\n`);
  writeDynamic();
  // Two-tone: the same components from kubai-icons-<fw>/duotone.
  for (const x of duo) write(path.join(dist, 'duotone', 'icons', `${x.def.name}.js`), `${fw === 'react' ? "'use client';\n" : ''}import data from 'kubai-icons/duotone/icons/${x.def.name}';\nimport { createKubaiIcon } from '../../create.js';\nexport default /* @__PURE__ */ createKubaiIcon('${pascal(x.def.name)}', data);\n`);
  write(path.join(dist, 'duotone', 'index.js'), `export { createKubaiIcon, KubaiIcon } from '../create.js';\n${duo.map((x) => { const P = pascal(x.def.name); return `export { default as ${P}, default as ${P}Icon } from './icons/${x.def.name}.js';`; }).join('\n')}\n`);
  write(path.join(dist, 'duotone', 'index.d.ts'), `export * from '../create.js';\nimport type { KubaiIconComponent } from '../create.js';\n${duo.map((x) => { const P = pascal(x.def.name); return `/** ${x.def.name} (two-tone) */\nexport declare const ${P}: KubaiIconComponent;\nexport declare const ${P}Icon: KubaiIconComponent;`; }).join('\n')}\n`);
  writeDynamic('duotone');
  // Line: the same components from kubai-icons-<fw>/line; they also take strokeWidth.
  for (const x of lineIcons) write(path.join(dist, 'line', 'icons', `${x.def.name}.js`), `${fw === 'react' ? "'use client';\n" : ''}import data from 'kubai-icons/line/icons/${x.def.name}';\nimport { createKubaiIcon } from '../../create.js';\nexport default /* @__PURE__ */ createKubaiIcon('${pascal(x.def.name)}', data);\n`);
  write(path.join(dist, 'line', 'index.js'), `export { createKubaiIcon, KubaiIcon } from '../create.js';\n${lineIcons.map((x) => { const P = pascal(x.def.name); return `export { default as ${P}, default as ${P}Icon } from './icons/${x.def.name}.js';`; }).join('\n')}\n`);
  write(path.join(dist, 'line', 'index.d.ts'), `export * from '../create.js';\nimport type { KubaiIconComponent } from '../create.js';\n${lineIcons.map((x) => { const P = pascal(x.def.name); return `/** ${x.def.name} (line) */\nexport declare const ${P}: KubaiIconComponent;\nexport declare const ${P}Icon: KubaiIconComponent;`; }).join('\n')}\n`);
  writeDynamic('line');
  console.log(`kubai-icons-${fw} → packages/${fw}/dist (and duotone/, line/)`);
}

// ---------- kubai-icons-svelte ----------
if (targets.has('svelte')) {
  const pkg = path.join(root, 'packages/svelte');
  const dist = path.join(pkg, 'dist');
  clean(dist);
  fs.cpSync(path.join(pkg, 'src'), dist, { recursive: true });
  const dynamic = fs.readFileSync(path.join(pkg, 'dynamic.template.svelte'), 'utf8');
  write(path.join(dist, 'icon-module.d.ts'), "import type { KubaiIconComponent } from './types.js';\ndeclare const icon: KubaiIconComponent;\nexport default icon;\n");
  for (const [style, names] of [
    ['', icons.map((ic) => ic.name)],
    ['duotone', duo.map((x) => x.def.name)],
    ['line', lineIcons.map((x) => x.def.name)]
  ]) {
    const dir = path.join(dist, style);
    const up = style ? '..' : '.';
    const core = style ? `kubai-icons/${style}` : 'kubai-icons';
    const exports = [`export { default as KubaiIcon } from '${up}/create.svelte';`];
    const types = [`export * from '${up}/types.js';`, `import type { KubaiIconComponent } from '${up}/types.js';`];
    if (!style) {
      const variants = "export { setVariant, VARIANTS } from 'kubai-icons/runtime';";
      exports.push(variants);
      types.push(variants);
    }
    for (const name of names) {
      const component = pascal(name);
      const file = `./icons/${name}.svelte`;
      write(path.join(dir, file), `<script>\n  import KubaiIcon from '${style ? '../..' : '..'}/create.svelte';\n  import icon from '${core}/icons/${name}';\n  let { active = $bindable(), ...props } = $props();\n</script>\n<KubaiIcon {...props} bind:active {icon} />\n`);
      exports.push(`export { default as ${component}, default as ${component}Icon } from '${file}';`);
      types.push(`export declare const ${component}: KubaiIconComponent;\nexport { ${component} as ${component}Icon };`);
    }
    write(path.join(dir, 'index.js'), exports.join('\n') + '\n');
    write(path.join(dir, 'index.d.ts'), types.join('\n') + '\n');
    write(path.join(dir, 'dynamic.svelte'), dynamic.replace("'kubai-icons/dynamic'", `'${core}/dynamic'`).replace("'./create.svelte'", `'${up}/create.svelte'`));
    write(path.join(dir, 'dynamic.d.ts'), `import type { Component } from 'svelte';\nimport type { IconName } from '${core}/dynamic';\nimport type { KubaiIconProps } from '${up}/types.js';\nexport declare const DynamicIcon: Component<KubaiIconProps & { name: IconName | (string & {}) }, {}, ''>;\n`);
    write(path.join(dir, 'dynamic.js'), "export { default as DynamicIcon } from './dynamic.svelte';\n");
  }
  console.log('kubai-icons-svelte → packages/svelte/dist (and duotone/, line/)');
}

// ---------- kubai-icons-react-native ----------
// Each style has an entry of its own: Metro keeps all that an entry lists.
if (targets.has('react-native')) {
  const pkg = path.join(root, 'packages/react-native');
  const dist = path.join(pkg, 'dist');
  clean(dist);
  fs.cpSync(path.join(pkg, 'src'), dist, { recursive: true });
  const shared = 'createKubaiIcon, KubaiIcon, KubaiMotionArea';
  write(path.join(dist, 'index.js'), `export { ${shared} } from './create.js';\n`);
  write(path.join(dist, 'index.d.ts'), "export * from './create.js';\n");
  for (const [style, type, module, names] of [
    ['layered', 'KubaiLayeredIconComponent', 'layered-icon-module', icons.map((ic) => ic.name)],
    ['duotone', 'KubaiIconComponent', 'icon-module', duo.map((x) => x.def.name)],
    ['line', 'KubaiLineIconComponent', 'line-icon-module', lineIcons.map((x) => x.def.name)]
  ]) {
    const dir = path.join(dist, style);
    write(path.join(dist, `${module}.d.ts`), `import type { ${type} } from './create.js';\ndeclare const icon: ${type};\nexport default icon;\n`);
    for (const name of names) write(path.join(dir, 'icons', `${name}.js`), `'use client';\nimport data from 'kubai-icons/${style === 'layered' ? '' : `${style}/`}icons/${name}';\nimport { createKubaiIcon } from '../../create.js';\nexport default /* @__PURE__ */ createKubaiIcon('${pascal(name)}', data);\n`);
    write(path.join(dir, 'index.js'), `export { ${shared} } from '../create.js';\n${names.map((name) => `export { default as ${pascal(name)}, default as ${pascal(name)}Icon } from './icons/${name}.js';`).join('\n')}\n`);
    write(path.join(dir, 'index.d.ts'), `export * from '../create.js';\nimport type { ${type} } from '../create.js';\n${names.map((name) => `/** ${name} */\nexport declare const ${pascal(name)}: ${type};\nexport declare const ${pascal(name)}Icon: ${type};`).join('\n')}\n`);
  }
  console.log('kubai-icons-react-native → packages/react-native/dist (layered/, duotone/, line/)');
}

// ---------- kubai-icons-style ----------
// The style engine is not open source (licenses/LICENSE-ENGINE), so it has a package of its own and no
// MIT package may carry it (tests/cli.test.js checks). The notice stays on every file it is built into.
/** The notices of the projects some line icons follow, shipped in every package beside its license. */
const NOTICES = 'THIRD-PARTY-NOTICES.txt';
const ENGINE_NOTICE = `/*! Kubai style engine ${ENGINE_VERSION}. Copyright (c) 2026 Kubai087. Not open source: https://github.com/kubai087/kubai-icons/blob/master/licenses/LICENSE-ENGINE */`;
if (targets.has('style')) {
  const pkg = path.join(root, 'packages/style'), src = path.join(pkg, 'src'), dist = path.join(pkg, 'dist');
  clean(dist);
  const min = { bundle: true, format: 'esm', platform: 'node', target: 'node20', minify: true, legalComments: 'none', logLevel: 'warning', banner: { js: ENGINE_NOTICE } };
  write(path.join(dist, 'bin.js'), `#!/usr/bin/env node\n${ENGINE_NOTICE}\nimport { run } from './cli.js';\nrun(process.argv.slice(2)).catch((e) => { console.error(e.message); process.exitCode = 1; });\n`);
  // How each icon moves and is toned, which the file a project gets carries beside the drawing.
  write(path.join(dist, 'icons.js'), `${ENGINE_NOTICE}\nexport default ${JSON.stringify(Object.fromEntries(lineIcons.map((x) => [x.def.name, x.def.tone ? [x.def.fx, x.def.tone] : [x.def.fx]])))};\n`);
  await build({ ...min, entryPoints: [path.join(src, 'cli.js')], outfile: path.join(dist, 'cli.js'), external: ['./engine.js', './icons.js'] });
  await build({ ...min, entryPoints: [path.join(src, 'engine.js')], outfile: path.join(dist, 'engine.js') });
  console.log(`kubai-icons-style → packages/style/dist (engine ${ENGINE_VERSION})`);
}

// ---------- kubai-icons-static ----------
if (targets.has('static')) {
  const pkg = path.join(root, 'packages/static');
  for (const d of ['svg', 'svg-soft', 'svg-duotone', 'svg-duotone-mono', 'svg-line']) clean(path.join(pkg, d));
  const duoFile = (def, colors) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="24" height="24" fill="none">${duoMarkup(def, { colors }).replace(/<g data-l="[^"]*">/g, '<g>').replace(/ pathLength="1"/g, '').replace(/__K__/g, 'd')}</svg>\n`;
  // Two-tone files in the default colours; the API recolours them (?color=).
  for (const x of duo) write(path.join(pkg, 'svg-duotone', `${x.def.name}.svg`), duoFile(x.def, { a: '#5A76F2', b: '#BDC8FA' }));
  // The same in currentColor, the light tone at 40% opacity: one colour, set by the page, in
  // two lightnesses. On white it matches the default file.
  for (const x of duo) write(path.join(pkg, 'svg-duotone-mono', `${x.def.name}.svg`), duoFile(x.def, { a: 'currentColor', b: 'currentColor', light: 0.4 }));
  write(path.join(pkg, 'duotone.json'), JSON.stringify(duoMeta));
  // Line files: the outline variant at the regular stroke, in currentColor so they take the
  // colour of the text around them when inlined (the API recolours them too).
  for (const x of lineIcons) write(path.join(pkg, 'svg-line', `${x.def.name}.svg`), lineStill(x.def, { id: 'l' }) + '\n');
  write(path.join(pkg, 'line.json'), JSON.stringify(lineMeta));
  for (const ic of icons) {
    write(path.join(pkg, 'svg', `${ic.name}.svg`), renderSVG(ic, { size: 24 }) + '\n');
    write(path.join(pkg, 'svg-soft', `${ic.name}.svg`), renderSVG(ic, { size: 24, accent: '#6F87B5', variant: 'soft' }) + '\n');
  }
  write(path.join(pkg, 'icons.json'), JSON.stringify(meta));
  write(path.join(pkg, 'categories.json'), JSON.stringify(publicCategories));
  console.log(`kubai-icons-static → packages/static (svg/, svg-soft/, svg-duotone/, svg-duotone-mono/, svg-line/)`);
}

// ---------- KubaiIcons (Swift) ----------
// The Swift package draws every style natively; the layered icons' motion runs their own
// definitions in JavaScriptCore (tools/swift-runtime.mjs).
if (targets.has('swift')) {
  const runtime = await swiftRuntime({ root, icons, badges });
  const n = writeSwift({ root, layered: icons, meta, renderInner, runtime, duo, line: lineIcons, version });
  console.log(`KubaiIcons (Swift) → packages/swift (${n.layered} layered, ${n.duotone} two-tone, ${n.line} line icons)`);
}

// ---------- kubai_icons (Flutter) ----------
// The Flutter package draws every style on its canvas; the layered icons' motion is sampled at
// keyframes here, since their definitions are JavaScript (tools/flutter.mjs).
if (targets.has('flutter')) {
  const n = await writeFlutter({ root, layered: icons, meta, duo, line: lineIcons, categories: publicCategories, version });
  console.log(`kubai_icons (Flutter) → packages/flutter (${n.layered} layered, ${n.duotone} two-tone, ${n.line} line icons)`);
}

// ---------- site data ----------
/** Enough for the default grid's opening screens on a large display. */
const FIRST_SCREEN_ICONS = 144;
if (targets.has('site')) {
  const out = path.join(root, 'site/public/data');
  clean(out);
  // Pre-bundled ES modules the browser loads as icons come into view: each category's base
  // icons, and separately its badged versions, which only the detail panel and collections
  // need. _first holds the default grid's opening screens, which would otherwise touch
  // nearly every category, and those icons are in no other chunk.
  clean(path.join(root, 'site/src/generated'));
  const chunks = new Map();
  const firstScreens = icons.filter((ic) => !ic.base).slice(0, FIRST_SCREEN_ICONS);
  const opening = new Set(firstScreens);
  for (const ic of icons) {
    if (opening.has(ic)) continue;
    const chunk = ic.base ? `${ic.category}.badged` : ic.category;
    if (!chunks.has(chunk)) chunks.set(chunk, []);
    chunks.get(chunk).push(ic);
  }
  chunks.set('_first', firstScreens);
  // The line icons, split the same way: _line holds the opening screens of their grid.
  const firstLine = lineIcons.filter((x) => !x.def.base).slice(0, FIRST_SCREEN_ICONS).map((x) => x.def.name);
  const openingLine = new Set(firstLine);
  lineIcons.forEach((x, i) => {
    const chunk = openingLine.has(x.def.name) ? '_line' : `line.${lineMeta[i].category}`;
    if (!chunks.has(chunk)) chunks.set(chunk, []);
    chunks.get(chunk).push({ name: x.def.name, _dir: 'line' });
  });
  // The showcase page's icon wall, in one small chunk of its own: every icon the listed
  // projects use (plus any duotone/line styles those projects use), then base icons to fill rows.
  const SHOWCASE_ICONS = 370;
  const plainByName = new Map(icons.filter((ic) => !ic.base).map((ic) => [ic.name, ic]));
  const duoNames = new Set(duo.filter((x) => !x.def.base).map((x) => x.def.name));
  const lineNames = new Set(lineIcons.filter((x) => !x.def.base).map((x) => x.def.name));
  const fnv = (s) => [...s].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619), 2166136261) >>> 0;
  const showcaseList = JSON.parse(fs.readFileSync(path.join(root, 'site/src/lib/showcase.json'), 'utf8'));
  const showcaseUsed = showcaseList.flatMap((p) => p.icons ?? []).filter((n) => plainByName.has(n));
  const showcaseFill = [...plainByName.keys()].sort((a, b) => fnv(a) - fnv(b));
  const showcaseNames = [...new Set([...showcaseUsed, ...showcaseFill])].slice(0, Math.max(SHOWCASE_ICONS, new Set(showcaseUsed).size));
  const showcaseExtras = [];
  const seenExtras = new Set();
  for (const p of showcaseList) {
    if (p.style !== 'duotone' && p.style !== 'line') continue;
    const pool = p.style === 'duotone' ? duoNames : lineNames;
    for (const n of p.icons ?? []) {
      const key = `${p.style}:${n}`;
      if (pool.has(n) && !seenExtras.has(key)) {
        seenExtras.add(key);
        showcaseExtras.push({ name: n, _dir: p.style });
      }
    }
  }
  chunks.set('_showcase', [...showcaseNames.map((n) => plainByName.get(n)), ...showcaseExtras]);
  const tmp = path.join(core, '.gen', 'site');
  clean(tmp);
  const entries = [];
  for (const [chunk, list] of chunks) {
    const file = path.join(tmp, `${chunk}.js`);
    const modPath = (ic) => ic._dir ? path.join(core, 'dist', ic._dir, 'icons', `${ic.name}.js`) : path.join(core, 'dist', 'icons', `${ic.name}.js`);
    write(file, `${list.map((ic, i) => `import i${i} from ${JSON.stringify(modPath(ic))};`).join('\n')}\nexport default [${list.map((_, i) => `i${i}`).join(',')}];\n`);
    entries.push({ in: file, out: chunk });
  }
  // The two-tone icons, few enough for one chunk, loaded when the browser switches style.
  const duoFile = path.join(tmp, '_duotone.js');
  write(duoFile, `${duo.map((x, i) => `import i${i} from ${JSON.stringify(path.join(core, 'dist', 'duotone', 'icons', `${x.def.name}.js`))};`).join('\n')}\nexport default [${duo.map((_, i) => `i${i}`).join(',')}];\n`);
  entries.push({ in: duoFile, out: '_duotone' });
  await build({ entryPoints: entries, outdir: path.join(out, 'icons'), bundle: true, format: 'esm', minify: true, target: 'es2020', legalComments: 'none', logLevel: 'warning' });
  // The line style's engine, which redraws a line icon with other corners, curves and spacing.
  // It runs in a worker (site/src/lib/line-shape.ts) and loads when a visitor changes the shape.
  await build({ entryPoints: { _shape: path.join(root, 'site/src/lib/line-shape.worker.js') }, banner: { js: ENGINE_NOTICE }, outdir: path.join(out, 'icons'), bundle: true, format: 'iife', minify: true, target: 'es2020', legalComments: 'none', logLevel: 'warning' });
  clean(path.join(core, '.gen'));
  // Sketch search: for each style, base icons only, the strokes someone would draw an icon with,
  // and the worker that searches them. The browser loads them the first time the sketch pad opens, so
  // they stay out of the initial page load.
  const sketches = {
    layered: icons.filter((ic) => !ic.base).map((ic) => [ic.name, shapeStrokes(renderInner(ic, { k: 'l', paint: palette('#5393FF', 'color'), names: false }), 31, -3)]),
    duotone: duo.filter((x) => !x.meta.base).map((x) => [x.def.name, shapeStrokes(duoMarkup(x.def, { colors: { a: '#5A76F2', b: '#BDC8FA' } }), 16)]),
    line: lineIcons.filter((x) => !x.meta.base).map((x) => [x.def.name, lineStrokes(x.def)]),
  };
  await build({ entryPoints: { _sketch: path.join(root, 'site/src/lib/sketch.worker.ts') }, outdir: path.join(out, 'icons'), bundle: true, format: 'iife', minify: true, target: 'es2022', legalComments: 'none', logLevel: 'warning' });
  for (const [style, list] of Object.entries(sketches)) {
    const bare = list.filter(([, strokes]) => !strokes.length).map(([name]) => name);
    if (bare.length) throw new Error(`sketch search: no strokes for ${style} ${bare.join(', ')}`);
    write(path.join(out, `sketch-${style}.json`), JSON.stringify(Object.fromEntries(list.map(([name, strokes]) => [name, packStrokes(strokes)]))));
  }
  // The index the site searches. It is revalidated on every visit and carries a hash of each
  // module, which lets the modules themselves be cached indefinitely.
  const hashes = Object.fromEntries([...chunks.keys(), '_duotone', '_shape', '_sketch'].map((chunk) => [chunk, crypto.createHash('sha256').update(fs.readFileSync(path.join(out, 'icons', `${chunk}.js`))).digest('hex').slice(0, 10)]));
  for (const style of ['layered', 'duotone', 'line']) {
    hashes[`sketch_${style}`] = crypto.createHash('sha256').update(fs.readFileSync(path.join(out, `sketch-${style}.json`))).digest('hex').slice(0, 10);
  }
  // The site marks each style's latest icons as new. A layered badged version goes by its base.
  const latest = latestNames(releases, meta.filter((m) => !m.base).map((m) => m.name));
  const siteMeta = meta.map((m) => (latest.has(m.base ?? m.name) ? { ...m, new: true } : m));
  const withNew = (metas, style) => {
    const since = sinceMap(styleReleases[style]), names = latestNames(styleReleases[style], metas.map((m) => m.name));
    return metas.map((m) => (names.has(m.name) ? { ...m, ...(since.has(m.name) ? { since: since.get(m.name) } : {}), new: true } : m));
  };
  // An icon's Chinese name comes from its search keywords. A two-tone or line icon without a
  // layered twin has none, so it carries the name from its own file.
  const allKeywords = JSON.parse(fs.readFileSync(path.join(root, 'icons', 'keywords.json'), 'utf8'));
  const withZh = (metas, defs) => metas.map((m, i) => (allKeywords[m.base ?? m.name] || !HAN.test(defs[i].zh ?? '') ? m : { ...m, zh: defs[i].zh }));
  write(path.join(out, 'index.json'), JSON.stringify({ version, count: icons.length, bases: icons.filter((i) => !i.base).length, categories, hashes, first: firstScreens.map((ic) => ic.name), firstLine, showcase: showcaseNames, icons: siteMeta, duotone: withNew(withZh(duoMeta, duoDefs), 'duotone'), line: withNew(withZh(lineMeta, lineDefs), 'line') }));
  // The markup behind /api/icon/<name>.svg, in one file per first two letters, so a
  // request reads only a small part of the set.
  const shards = new Map();
  for (const ic of icons) {
    const prefix = ic.name.slice(0, 2);
    if (!shards.has(prefix)) shards.set(prefix, {});
    shards.get(prefix)[ic.name] = [renderInner(ic, { k: '__K__', paint: 'template', names: false }), ...(ic.tone ? [ic.tone] : [])];
  }
  for (const [prefix, shard] of shards) write(path.join(out, 'templates', `${prefix}.json`), JSON.stringify(shard));
  // Search keywords load separately, so the grid does not wait for them.
  write(path.join(out, 'keywords.json'), JSON.stringify(Object.fromEntries(icons.filter((i) => !i.base && allKeywords[i.name]).map((i) => [i.name, allKeywords[i.name]]))));
  // Each translated language's words for the icons, loaded only on that language's pages.
  const i18n = path.join(root, 'site/src/i18n');
  for (const { name: language } of fs.readdirSync(i18n, { withFileTypes: true }).filter((e) => e.isDirectory())) write(path.join(out, 'keywords', `${language}.json`), fs.readFileSync(path.join(i18n, language, 'icons.json'), 'utf8'));
  // Plain-text guides for language models: llms.txt says what the library is and where to
  // look, llms-full.txt adds usage and every icon's exact name, so an agent writing code
  // can find an icon without running the site's script.
  const pub = path.join(root, 'site/public');
  const SITE = 'https://icons.kubai.design';
  const bases = icons.filter((ic) => !ic.base);
  const badged = new Map();
  for (const ic of icons) if (ic.base) badged.set(ic.base, [...(badged.get(ic.base) || []), ic.name.slice(ic.base.length + 1)]);
  const intro = `# Kubai Icons

> ${icons.length.toLocaleString('en')} animated icons in one consistent style (${bases.length} objects, plus badged and slashed "off" versions), for React, Vue, Svelte, Solid, SwiftUI, Flutter, Rust, Go (MyGo and NSGo), plain JavaScript, web components and static SVG. MIT licensed. Current version: ${version}.

Each icon moves like the object on hover: a folder opens, an envelope unseals, a lock springs open. Every color derives from one accent through CSS, so icons follow \`currentColor\`.

Icon names are kebab-case (\`folder-plus\`). In the React, Vue, Svelte, Solid and JavaScript packages each icon is exported in PascalCase (\`FolderPlus\`); React, Vue, Svelte and Solid also export it with an \`Icon\` suffix (\`FolderPlusIcon\`). In the Go packages each icon is a function in package \`kubai\` in MixedCaps, with initialisms in capitals (\`kubai.FolderPlus()\`, \`kubai.FilePDF()\`). Only names in the icon list exist; do not guess others.

Every icon, in all three styles, also comes as a Swift package for SwiftUI (iOS, macOS, visionOS, tvOS and watchOS), drawn and animated natively: https://github.com/kubai087/kubai-icons-swift. For Flutter, on every platform it runs on, they come as \`kubai_icons\` on pub.dev. For Rust, the \`kubai-icons\` crate on crates.io writes them as SVG, frame by frame. For Native Shell (NSH) apps, in Rust and TSX, they come as \`kubai-icons-nsh\` on crates.io.
`;
  const usage = `## Packages

| Package | For |
| --- | --- |
| \`kubai-icons-react\` | React 18+ and Next.js, server rendering included |
| \`kubai-icons-vue\` | Vue 3 and Nuxt |
| \`kubai-icons-svelte\` | Svelte 5.20+ and SvelteKit |
| \`kubai-icons-solid\` | Solid 1.9+ and SolidStart |
| \`kubai-icons\` | Any page: a framework-free API and the \`<kubai-icon>\` web component |
| \`kubai-icons-static\` | Standalone SVG files for \`<img>\`, design tools, native apps and CDNs |
| \`KubaiIcons\` (Swift) | SwiftUI on iOS, macOS, visionOS, tvOS and watchOS: all three styles, drawn and animated natively |
| \`kubai_icons\` (pub.dev) | Flutter 3.32+ on every platform: all three styles, drawn and animated natively |
| \`kubai-icons\` (crates.io) | Rust 1.82+: all three styles and their motion, as SVG frames for any renderer |
| \`kubai-icons-nsh\` (crates.io) | Native Shell (NSH) 0.11+ apps in Rust and TSX: all three styles, drawn and animated natively |

## React

\`\`\`tsx
import { Folder, CalendarCheck } from "kubai-icons-react";

<Folder />                                   // 24px, follows the text color
<CalendarCheck size={32} color="#22C55E" variant="soft" badgeColor="semantic" />

<button data-kubai-trigger>                  {/* plays when the button is hovered */}
  <Folder size={18} trigger="parent" /> Open
</button>
\`\`\`

Props: \`size\`, \`color\`, \`variant\` (\`"color"\` or \`"soft"\`), \`badgeColor\` (any color or \`"semantic"\`), \`trigger\` (\`"hover"\`, \`"parent"\`, \`"auto"\` or \`"none"\`), \`hover\`, \`active\` / \`defaultActive\` / \`onActiveChange\`, \`title\`, plus any SVG prop. \`DynamicIcon\` from \`kubai-icons-react/dynamic\` loads an icon by name.

## Vue

\`\`\`vue
<script setup>
import { Folder, BellOff } from "kubai-icons-vue";
</script>

<template>
  <Folder :size="28" color="#6366F1" />
  <BellOff variant="soft" title="Muted" />
</template>
\`\`\`

Props match React; \`active\` works with \`v-model:active\`. \`DynamicIcon\` from \`kubai-icons-vue/dynamic\` loads an icon by name.

## Svelte

\`\`\`svelte
<script>
  import { Folder } from "kubai-icons-svelte";
</script>

<Folder size={28} title="Files" />
\`\`\`

Use \`kubai-icons-svelte/dynamic\` to load a component by name. The two-tone and line styles use the \`/duotone\` and \`/line\` subpaths.

## Solid

\`\`\`tsx
import { Folder, BellOff } from "kubai-icons-solid";
\`\`\`

Requires Solid 1.9 or later. Props match React. Append \`/dynamic\` to the style entry point to load an icon by name with \`DynamicIcon\`.

## JavaScript and the web component

\`\`\`js
import { createIcon, Folder, MailPlus } from "kubai-icons";
document.body.append(createIcon(Folder, { size: 24 }), createIcon(MailPlus, { color: "#EC4899" }));
\`\`\`

With no build step:

\`\`\`html
<script type="module" src="https://cdn.jsdelivr.net/npm/kubai-icons@0/dist/cdn/element.js"></script>
<kubai-icon name="folder-plus" size="32" color="#6366F1"></kubai-icon>
\`\`\`

## Static SVG

\`\`\`html
<img src="https://cdn.jsdelivr.net/npm/kubai-icons-static@0/svg/folder.svg" width="28" height="28" alt="" />
\`\`\`

Each file includes a margin for the drop shadow, so a 28px image matches a live icon at 24px. For another color: \`${SITE}/api/icon/folder.svg?color=EC4899\`.

The line and two-tone icons are also on Iconify as \`kubai-line\` and \`kubai-duotone\` (for example \`kubai-line:folder\`, or \`@iconify-json/kubai-line\` for UnoCSS, Tailwind CSS and Astro Icon). In Tailwind CSS 4 with \`@iconify/tailwind4\` the class is \`icon-[kubai-line--folder]\`; UnoCSS's icons preset needs \`iconifyCollectionsNames: ['kubai-line', 'kubai-duotone']\` before \`i-kubai-line-folder\` works. Iconify icons are static, without the hover motion. Details, including the Iconify plugin for Figma: ${SITE}/docs/guides/iconify/

Xcode asset catalogs and \`NSImage\` render SVG masks at low resolution and leave out drop shadows. Most layered files use masks, as do some line and two-tone files, so they look blurry in Xcode at larger sizes. For SwiftUI, use the Swift package below.

## Swift

In Xcode, choose File › Add Package Dependencies… and enter \`https://github.com/kubai087/kubai-icons-swift\`, or in \`Package.swift\`: \`.package(url: "https://github.com/kubai087/kubai-icons-swift", from: "${version}")\` with the product \`KubaiIcons\`. Versions follow the npm packages. Requires iOS 17, macOS 14, tvOS 17, watchOS 10 or visionOS 1.

\`\`\`swift
import KubaiIcons

KubaiIcon(.folder)                                 // layered: plays while the pointer is over it
KubaiIcon(.folderPlus, color: .green, variant: .soft, badge: .semantic)
KubaiIcon(.bookmark, isOn: saved)                  // icons a tap toggles: the saved state

KubaiDuotoneIcon(.folder)                          // plays while the pointer is over it
KubaiDuotoneIcon(.bell, isActive: isOn)            // runs in while true, back when false
KubaiDuotoneIcon(.bell, trigger: unreadCount)      // plays in and back once per change
KubaiDuotoneIcon(.calendarCheck, size: 32, badge: .semantic)

KubaiLineIcon(.bell)                               // plays once when the pointer arrives
KubaiLineIcon(.wifi, isActive: searching)          // a looping motion repeats while true
KubaiLineIcon(.bell, strokeWidth: 1.5, variant: .lineDuo, color: .indigo)
\`\`\`

Layered icons are \`KubaiIcon\` with \`KubaiIconName\` (badged and slashed ones included); two-tone icons are \`KubaiDuotoneIcon\` with \`KubaiDuotoneName\`; line icons are \`KubaiLineIcon\` with \`KubaiLineName\`. Names are the web names in camel case (\`alarm-clock\` is \`.alarmClock\`). Layered parameters: \`size\` (points, default 24), \`color\` (the accent every color derives from, default #5393FF), \`variant\` (\`.color\` or \`.soft\`), \`isOn\` (the on state of icons a tap toggles), \`badge\`, \`label\`. Two-tone parameters: \`size\` (points, default 24), \`color\`, \`light\`, \`badge\` (\`.primary\`, \`.semantic\` or \`.custom(Color)\`), \`label\` (for VoiceOver). Line parameters: \`size\`, \`strokeWidth\` (above 0, default 2), \`variant\` (\`.outline\`, \`.lineDuo\`, \`.fill\`, \`.solidTint\`), \`color\` (default \`.primary\`), \`background\` (what the light tone and fill mix toward), \`badge\`, \`label\`. A layered or two-tone icon holds its hover pose; a line motion plays once and returns to rest. Layered motion runs the web definition in JavaScriptCore, so on watchOS layered icons are drawn at rest.

The package data for all three styles is about 1.7 MB compressed.

## Flutter

\`flutter pub add kubai_icons\`. Versions follow the npm packages. Requires Flutter 3.32.

\`\`\`dart
import 'package:kubai_icons/kubai_icons.dart';

const KubaiIcon(KubaiIcons.folder, color: kubaiBlue)
KubaiIcon(KubaiIcons.folderPlus, size: 32, variant: KubaiIconVariant.soft, semanticBadge: true)
KubaiIcon(KubaiIcons.bookmark, selected: saved, onSelectedChanged: save)

KubaiDuotoneIcon(KubaiDuotoneIcons.bell, trigger: unread)   // plays once per change
KubaiLineIcon(KubaiLineIcons.wifi, active: connecting)      // plays while true
const KubaiLineIcon(KubaiLineIcons.bell, strokeWidth: 1.5, variant: KubaiLineVariant.lineDuo)

KubaiMotionArea(child: button)                              // plays the icons inside with the whole button
\`\`\`

Names are the web names in camel case (\`alarm-clock\` is \`alarmClock\`). An icon plays by itself when the mouse is over it or it is tapped. Every widget takes \`size\` and \`color\` (by default the \`IconTheme\`'s), \`badgeColor\`, \`semanticBadge\`, \`active\`, \`trigger\`, \`progress\` (0 to 1), \`interactive\` and \`semanticLabel\`. Only the icons named in the code are built into the app; \`package:kubai_icons/catalog.dart\` lists them all for a picker.

## Rust

\`cargo add kubai-icons\`. Versions follow the npm packages. Requires Rust 1.82. The crate returns SVG text; draw it with a renderer such as \`resvg\`.

\`\`\`rust
use kubai_icons::{duotone, layered, line};

let blue = [0x53, 0x93, 0xFF];
let folder = layered::folder().svg(&layered::paint(blue));                                 // at rest
let moving = duotone::camera().svg_at(120.0, &duotone::paint(blue));                        // 120 ms into its hover
let lock = line::lock().look(line::Variant::LineDuo, 1.5).svg(&line::paint(blue));          // variant and stroke width

let mut player = layered::Player::default();
player.hover(layered::folder(), true, 0.0);                                                 // milliseconds on your clock
let (svg, more) = player.frame(layered::folder(), 16.0, &layered::paint(blue));             // ask again while more is true
\`\`\`

Names are the web names in snake case (\`alarm-clock\` is \`alarm_clock\`); a name Rust reserves ends with an underscore (\`line::type_\`). \`layered::Paint\` has \`variant\` (\`Variant::Color\` or \`Variant::Soft\`), \`badge\` and \`ids\`, a prefix each icon needs when several share one document. Only the icons named in the code are built into the program; \`ALL\` in each module lists them all.

## Native Shell (NSH)

\`nsh add kubai-icons-nsh\` in a TSX app, \`cargo add kubai-icons-nsh\` in a Rust one. Versions follow the npm packages. Requires NSH 0.11.

\`\`\`tsx
import { LineIcon, TrashIcon } from "kubai-icons-nsh/line";              // also /duotone (DuotoneIcon) and /layered (LayeredIcon)

<LineIcon icon={TrashIcon} size={20} strokeWidth={1.5} variant="line-duo" label="Delete" />
\`\`\`

In Rust: \`line_icon().icon(line::trash()).size(20.0)\`, with \`duotone_icon()\` and \`layered_icon()\` for the other styles and the icon names of the Rust crate. Props: \`size\`, \`color\`, \`badgeColor\`, \`hover\` (a boolean; left out, the motion follows the mouse) and \`label\`; also \`variant\` (line and layered), \`strokeWidth\` and \`fillColor\` (line), \`lightColor\` (line and two-tone), \`semanticBadge\` (line and layered) and \`active\` (layered).

## Two-tone style

${duo.length} icons also come in a two-tone style: solid shapes on a 16 grid, a light body with accents in the brand colour, each with a hover motion. Import them from the \`duotone\` path of any package; names and props are the same, so switching style is one import:

\`\`\`tsx
import { Folder, BellOff } from "kubai-icons-react/duotone";
<Folder size={24} color="#5A76F2" />
\`\`\`

Also \`kubai-icons-vue/duotone\`, \`kubai-icons-svelte/duotone\`, \`kubai-icons-solid/duotone\`, \`kubai-icons/duotone\`, \`KubaiDuotoneIcon(.folder)\` in the Swift package, \`KubaiDuotoneIcon(KubaiDuotoneIcons.folder)\` in the Flutter package, \`duotone::folder()\` in the Rust package, \`<kubai-icon name="folder" icon-style="duotone">\` and \`kubai-icons-static/svg-duotone/<name>.svg\` (or \`svg-duotone-mono/\`, in \`currentColor\`). The light tone is the primary at 40% over white; set \`--kd-b\` for another. Two-tone names: ${duo.map((x) => x.def.name).join(', ')}.

## Line style

${lineIcons.length} icons also come in a line style after SF Symbols: rounded strokes on a 24 grid whose width follows the text weight (\`strokeWidth\` any width above 0, default 2), in four variants (\`outline\`, \`line-duo\`, \`fill\`, \`solid-tint\`), each with a hover motion. Import them from the \`line\` path of any package:

\`\`\`tsx
import { Lock, Camera } from "kubai-icons-react/line";
<Lock size={24} strokeWidth={2} variant="line-duo" />
\`\`\`

Also \`kubai-icons-vue/line\`, \`kubai-icons-svelte/line\`, \`kubai-icons-solid/line\`, \`kubai-icons/line\`, \`KubaiLineIcon(.lock)\` in the Swift package, \`KubaiLineIcon(KubaiLineIcons.lock)\` in the Flutter package, \`line::lock()\` in the Rust package, \`<kubai-icon name="lock" icon-style="line" stroke-width="2">\` and \`kubai-icons-static/svg-line/<name>.svg\`. Lines are currentColor; the light tone and the fill mix it toward \`--kl-bg\` (white), or set \`--kl-light\` and \`--kl-fill\`. Line names: ${lineIcons.map((x) => x.def.name).join(', ')}.

## Updating

New icons come out in new releases. Icons marked "since" a version need at least that version installed: \`npm install kubai-icons-react@latest\` (or the package you use).
`;
  const docs = `## Docs

- [Overview](${SITE}/docs/): install, versioning and updating
- [React](${SITE}/docs/react/)
- [Vue](${SITE}/docs/vue/)
- [Svelte](${SITE}/docs/svelte/)
- [Solid](${SITE}/docs/solid/)
- [JavaScript and web component](${SITE}/docs/javascript/)
- [Static SVG](${SITE}/docs/static/)
- [Swift](${SITE}/docs/swift/): all three styles in SwiftUI
- [Flutter](${SITE}/docs/flutter/): all three styles as Flutter widgets
- [Rust](${SITE}/docs/rust/): all three styles as SVG frames, a crate by @ahonn
- [NSH](${SITE}/docs/nsh/): all three styles in Native Shell apps, in Rust and TSX
- [MyGo](${SITE}/docs/mygo/): every style in MyGo native UI, a Go module by @houko
- [NSGo](${SITE}/docs/nsgo/): every style in NSGo native UI, a Go module
- [Community packages](${SITE}/docs/community/): unofficial packages for other languages and frameworks
- [Choose a style](${SITE}/docs/guides/styles/): the layered, two-tone and line styles compared, and how to switch between them in every package
- [Two-tone style](${SITE}/docs/guides/duotone/): the solid two-tone icons, their colors and motion
- [Line style](${SITE}/docs/guides/line/): the line icons, their stroke width and four variants
- [Style engine](${SITE}/docs/guides/style-engine/): redraw the line icons anywhere between round and sharp, and use that style in a project with \`npx kubai-icons-style\`
- [Iconify](${SITE}/docs/guides/iconify/): the line and two-tone icons as the Iconify sets kubai-line and kubai-duotone, in Iconify components, Tailwind CSS, UnoCSS, the Iconify API and the Iconify plugin for Figma
- [Customize](${SITE}/docs/customize/): color, variants, badges and triggers
- [Accessibility](${SITE}/docs/accessibility/)
- [Performance](${SITE}/docs/performance/)
- [Design](${SITE}/docs/design/): how an icon is drawn
- [Agent skill](${SITE}/skill/): draw new icons in the same style with a coding agent

## Guides and comparisons

- [Next.js](${SITE}/docs/guides/nextjs/), [Nuxt](${SITE}/docs/guides/nuxt/), [Tailwind CSS](${SITE}/docs/guides/tailwind/), [shadcn/ui](${SITE}/docs/guides/shadcn-ui/), [no build step](${SITE}/docs/guides/no-build/): framework guides
- [Play from a button](${SITE}/docs/guides/button-hover/), [colors and dark mode](${SITE}/docs/guides/colors-dark-mode/), [design tools](${SITE}/docs/guides/figma/): usage guides
- [Lucide](${SITE}/docs/compare/lucide/), [Heroicons](${SITE}/docs/compare/heroicons/), [Phosphor](${SITE}/docs/compare/phosphor/), [Tabler Icons](${SITE}/docs/compare/tabler/), [Hugeicons](${SITE}/docs/compare/hugeicons/), [Material Symbols](${SITE}/docs/compare/material-symbols/), [Font Awesome](${SITE}/docs/compare/font-awesome/): comparisons, with name tables for switching
- [Icon sets](${SITE}/icons/sets/): icons picked for one kind of product, such as dashboards, online stores, chat apps, media players and smart home apps

## Icons

- [Every icon name, by category](${SITE}/llms-full.txt): plain text, with usage
- [Browse and search](${SITE}/icons/): one page per icon at ${SITE}/icons/<name>/, with its hover motion and usage
`;
  write(path.join(pub, 'llms.txt'), `${intro}\n${docs}`);
  const firstRelease = Object.keys(releases).sort(compareVersions)[0];
  const list = categories.filter((c) => bases.some((ic) => ic.category === c.id)).map((c) => {
    const rows = bases.filter((ic) => ic.category === c.id).map((ic) => {
      const extra = badged.get(ic.name);
      const tags = (ic.tags || []).filter((t) => !HAN.test(t) && t !== ic.name).slice(0, 6);
      const when = since.get(ic.name);
      return `- ${ic.name}${ic.zh ? ` (${ic.zh})` : ''}${tags.length ? `: ${tags.join(', ')}` : ''}${extra ? `. Also -${extra.join(', -')}` : ''}${when && when !== firstRelease ? `. Since ${when}` : ''}`;
    });
    return `### ${c.en} (${c.id})\n\n${rows.join('\n')}`;
  });
  write(path.join(pub, 'llms-full.txt'), `${intro}\n${usage}\n${docs}\n## Icon list\n\nEach line is a base icon name, its Chinese name and a few search words. "Also -plus, -check" means \`<name>-plus\` and \`<name>-check\` exist too. "Since" marks icons added after the first release.\n\n${list.join('\n\n')}\n`);
  // The social card rides along as a static file.
  fs.mkdirSync(path.join(pub, 'assets'), { recursive: true });
  fs.cpSync(path.join(root, 'assets', 'og.png'), path.join(pub, 'assets', 'og.png'));
  console.log(`site data → site/public/data, site/src/generated`);
}
for (const p of ['core', 'react', 'vue', 'svelte', 'solid', 'react-native', 'static']) fs.cpSync(path.join(root, 'licenses', 'LICENSE-ICONS'), path.join(root, 'packages', p, 'LICENSE'));
fs.cpSync(path.join(root, 'licenses', 'LICENSE-ENGINE'), path.join(root, 'packages/style/LICENSE'));
for (const p of ['core', 'react', 'vue', 'svelte', 'solid', 'react-native', 'static', 'style']) fs.cpSync(path.join(root, 'licenses', NOTICES), path.join(root, 'packages', p, NOTICES));
console.log(`Done in ${((Date.now() - t0) / 1000).toFixed(1)}s, version ${version}`);
