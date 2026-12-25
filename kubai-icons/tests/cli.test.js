// npx kubai-icons-style: the icons it writes, and what it does to a project's files.
import { afterEach, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { createKubaiIcon } from 'kubai-icons-react';
import * as components from 'kubai-icons-react/line';
import { run } from '../packages/style/dist/cli.js';
import { names } from '../packages/core/dist/line/dynamic.js';
import { drawShaped, ENGINE_VERSION, shapeAt, shapeIcon } from '../packages/style/src/engine.js';
import { shapedMarkup } from '../packages/core/src/line.js';

const VARIANTS = ['outline', 'line-duo', 'fill', 'solid-tint'];
const made = [];
afterEach(() => { for (const d of made.splice(0)) fs.rmSync(d, { recursive: true, force: true }); });

/** A project of the given files, with the repo's packages installed. */
function project(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kubai-cli-'));
  made.push(dir);
  fs.symlinkSync(path.resolve(__dirname, '../node_modules'), path.join(dir, 'node_modules'));
  for (const [f, text] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), text); }
  return { dir, read: (f) => fs.readFileSync(path.join(dir, f), 'utf8'), has: (f) => fs.existsSync(path.join(dir, f)) };
}
const style = async (p, ...args) => { const out = []; await run([...args, '--dir', p.dir], (x) => out.push(x)); return out.join('\n'); };

describe('icons kept in a shape', () => {
  it('are what the engine draws, in every variant and between the kept strokes', () => {
    const off = [];
    for (const [i, name] of names.entries()) {
      if (i % 9) continue;
      const shape = shapeAt([100, 50, 84, 20][(i / 9) % 4]), icon = shapeIcon(name, shape);
      for (const variant of VARIANTS) for (const s of [1, 1.75, 2, 3]) {
        const a = shapedMarkup(icon, { s, variant }), b = drawShaped({ name, variant, s, shape });
        const na = a.match(/-?\d+(\.\d+)?/g), nb = b.match(/-?\d+(\.\d+)?/g);
        if (/[{}]|NaN/.test(a) || na.length !== nb.length || na.some((v, k) => Math.abs(v - nb[k]) > 0.1)) off.push(`${name} ${variant} ${s}`);
      }
    }
    expect(off).toEqual([]);
  }, 120000);

  it('go by the names of the components', async () => {
    const all = Object.keys(components).filter((x) => x.endsWith('Icon') && names.length && x !== 'KubaiIcon' && x !== 'createKubaiIcon');
    const p = project({ 'a.jsx': `import { ${all.slice(0, 40).join(', ')} } from "kubai-icons-react/line";\n` });
    expect(await style(p, '0')).toContain('Put 40 line icons');
  });
});

// The engine has a license of its own (licenses/LICENSE-ENGINE). What is published under MIT stays free for
// anyone to copy, so the engine must never be in one of the MIT packages.
describe('the license of the engine', () => {
  const root = path.resolve(__dirname, '..'), text = (f) => fs.readFileSync(path.join(root, f), 'utf8');
  const all = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? all(path.join(d, e.name)) : /\.[cm]?js$/.test(e.name) ? [path.join(d, e.name)] : []));
  it('keeps it out of the MIT packages', () => {
    expect(text('packages/style/dist/engine.js')).toContain('shapeIcon');
    for (const p of ['core', 'react', 'vue', 'svelte', 'solid']) {
      const dir = path.join(root, 'packages', p, 'dist');
      if (!fs.existsSync(dir)) continue;
      expect(JSON.parse(text(`packages/${p}/package.json`)).license).toBe('MIT');
      expect(all(dir).filter((f) => { const x = fs.readFileSync(f, 'utf8'); return x.includes('Kubai style engine') || x.includes('ENGINE_VERSION') || x.includes('shapeIcon'); })).toEqual([]);
    }
  });
  it('goes with the package, its notice on every file', () => {
    expect(JSON.parse(text('packages/style/package.json')).license).toBe('SEE LICENSE IN LICENSE');
    expect(text('packages/style/LICENSE')).toBe(text('licenses/LICENSE-ENGINE'));
    for (const f of all(path.join(root, 'packages/style/dist'))) expect(fs.readFileSync(f, 'utf8')).toContain(`Kubai style engine ${ENGINE_VERSION}. Copyright (c) 2026 Kubai087. Not open source`);
  });
});

describe('npx kubai-icons-style', () => {
  const App = `import { Folder, MailIcon as Letter, KubaiIcon } from "kubai-icons-react/line";\nimport { Bell } from "kubai-icons-react";\nexport default () => <><Folder /><Letter /><Bell /></>;\n`;
  const Nav = `import {\n  Camera,\n  Lock,\n} from 'kubai-icons-react/line'\nexport const Nav = () => <Camera variant="fill" />\n`;

  it('draws the icons a project uses, and points its imports at them', async () => {
    const p = project({ 'src/App.jsx': App, 'src/ui/Nav.jsx': Nav });
    expect(await style(p, 'sharp')).toMatch(/Drew 4 line icons in src\/kubai-line\.js/);
    // the file says which engine drew it
    expect(p.read('src/kubai-line.js')).toContain(`"engine":"${ENGINE_VERSION}"`);
    expect(p.read('src/App.jsx')).toBe(App.replace('import { Folder, MailIcon as Letter, KubaiIcon } from "kubai-icons-react/line";', 'import { Folder, MailIcon as Letter } from "./kubai-line.js";\nimport { KubaiIcon } from "kubai-icons-react/line";'));
    expect(p.read('src/ui/Nav.jsx')).toBe(Nav.replace('kubai-icons-react/line', '../kubai-line.js'));
    const file = p.read('src/kubai-line.js');
    expect(file.startsWith('"use client";')).toBe(true);
    // the components show what the engine draws, at the stroke and variant of their props
    const icon = Function(`return (${/createKubaiIcon\("Lock", (.*)\);/.exec(file)[1]})`)();
    const html = renderToString(createElement(createKubaiIcon('Lock', icon), { variant: 'fill', strokeWidth: 1.75 }));
    const paths = (x) => [...x.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]);
    expect(paths(html)).toEqual(paths(drawShaped({ name: 'lock', variant: 'fill', s: 1.75, shape: shapeAt(100) })));
  });

  it('keeps the shape when run again, and adds icons imported since', async () => {
    const p = project({ 'src/App.jsx': App });
    await style(p, '50');
    const first = p.read('src/kubai-line.js');
    await style(p);
    expect(p.read('src/kubai-line.js')).toBe(first);
    fs.writeFileSync(path.join(p.dir, 'src/New.jsx'), `import { Star } from "kubai-icons-react/line";\n`);
    expect(await style(p)).toContain('Drew 3 line icons');
    expect(p.read('src/New.jsx')).toBe(`import { Star } from "./kubai-line.js";\n`);
    expect(p.read('src/kubai-line.js')).toContain('"corner":0.7');
    // one value on its own keeps the others
    await style(p, '--corners', '10');
    expect(p.read('src/kubai-line.js')).toContain('"shape":{"corner":0.1,"smooth":0.25,"space":0.5,"cap":"round"}');
  });

  it('puts everything back with round', async () => {
    const p = project({ 'src/App.jsx': App, 'src/ui/Nav.jsx': Nav });
    await style(p, 'crisp');
    await style(p, 'round');
    expect(p.has('src/kubai-line.js')).toBe(false);
    expect(p.read('src/App.jsx')).toBe(App);
    expect(p.read('src/ui/Nav.jsx')).toBe(Nav);
  });

  it('works for Vue, Svelte, Solid and plain JavaScript', async () => {
    const vue = project({ 'src/App.vue': `<script setup>\nimport { Folder } from "kubai-icons-vue/line";\n</script>\n<template><Folder /></template>\n` });
    await style(vue, 'sharp');
    expect(vue.read('src/App.vue')).toContain('from "./kubai-line.js"');
    expect(vue.read('src/kubai-line.js')).toContain('from "kubai-icons-vue"');
    const svelte = project({ 'src/App.svelte': `<script>\n  import { Folder } from "kubai-icons-svelte/line";\n</script>\n<Folder />\n` });
    await style(svelte, 'sharp');
    expect(svelte.read('src/App.svelte')).toContain('  import { Folder } from "./kubai-line/index.js";');
    expect(svelte.has('src/kubai-line/Folder.svelte')).toBe(true);
    await style(svelte, 'round');
    expect(svelte.has('src/kubai-line')).toBe(false);
    expect(svelte.read('src/App.svelte')).toContain('from "kubai-icons-svelte/line"');
    const solid = project({ 'App.jsx': `import { Folder } from "kubai-icons-solid/line";\n` });
    await style(solid, 'sharp');
    expect(solid.read('kubai-line.js')).toContain('from "kubai-icons-solid"');
    const js = project({ 'main.js': `import { createIcon, Folder } from "kubai-icons/line";\n` });
    await style(js, 'sharp');
    expect(js.read('main.js')).toBe(`import { Folder } from "./kubai-line.js";\nimport { createIcon } from "kubai-icons/line";\n`);
  });

  it('writes TypeScript in a TypeScript project, with the extension Node asks for', async () => {
    const files = (config) => ({ 'tsconfig.json': config, 'src/App.tsx': `import { Folder } from "kubai-icons-react/line";\n` });
    const p = project(files('{ "compilerOptions": { "moduleResolution": "bundler" } }'));
    await style(p, '50');
    expect(p.read('src/App.tsx')).toContain('"./kubai-line"');
    expect(p.has('src/kubai-line.ts')).toBe(true);
    const node = project(files('{ "compilerOptions": { "module": "nodenext" } }'));
    await style(node, '50');
    expect(node.read('src/App.tsx')).toContain('"./kubai-line.js"');
  });

  it('says what it cannot do, and then changes nothing', async () => {
    const p = project({ 'src/App.jsx': App, 'src/kubai-line.js': 'export const mine = 1;\n' });
    await expect(style(p, '50')).rejects.toThrow('was not made by this command');
    await expect(style(p)).rejects.toThrow('Which shape?');
    await expect(style(p, 'bold')).rejects.toThrow('No shape named bold');
    await expect(style(p, '120')).rejects.toThrow('0 to 100');
    await expect(style(p, '--corner', '5')).rejects.toThrow('Unknown option --corner');
    expect(p.read('src/App.jsx')).toBe(App);
    const two = project({ 'a.jsx': App, 'b.vue': `<script>\nimport { Folder } from "kubai-icons-vue/line";\n</script>` });
    await expect(style(two, '50')).rejects.toThrow('react and vue');
    await expect(style(project({ 'a.js': '' }), '50')).rejects.toThrow('No line icon imports found');
    const star = project({ 'src/App.jsx': App, 'src/all.js': `import * as icons from "kubai-icons-react/line";\n` });
    expect(await style(star, '50', '--dry-run')).toMatch(/Would draw 2 line icons[\s\S]*src\/all\.js: kubai-icons-react\/line/);
    expect(star.read('src/App.jsx')).toBe(App);
  });
});
