// Copyright (c) 2026 Kubai087. Licensed under the Kubai Style Engine License; see licenses/LICENSE-ENGINE.
// The command line: npx kubai-icons-style 50
// Draws the line icons a project uses in another shape. It writes them to one file of the project
// (kubai-line.js or .ts; a folder of components for Svelte) and points the project's imports of
// kubai-icons-<framework>/line at it. The components keep their names and props. Run again it
// draws the file anew, with any icon imported since; `round` puts the imports back.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import ICONS from './icons.js'; // { name: [effect, tone] }, written by tools/build.mjs

const HELP = `kubai-icons-style [value] [options]

  Draw the Kubai line icons this project uses in another shape.

  value        0 to 100, from round to sharp, or round, neutral, crisp or sharp.
               Left out, the project's icons are drawn again in the shape they have.

  --corners    0 to 100: how round corners are (100 as designed, 0 square)
  --curves     0 to 100: how smoothly corners run into the lines
  --spacing    0 to 100: how much clear space parts keep
  --ends       round or flat line ends
  --dir        the project folder (default: this one)
  --out        the file to write (default: src/kubai-line, or kubai-line without a src folder)
  --dry-run    say what would change, and change nothing

  Try shapes at https://icons.kubai.design/icons/?style=line
  Guide: https://icons.kubai.design/docs/guides/style-engine/
  License: free to use in any product, not open source. See LICENSE.`;

const FRAMEWORKS = ['react', 'vue', 'svelte', 'solid', 'react-native'];
const NAMED = { round: 0, neutral: 33, crisp: 67, sharp: 100 };
const SKIP = new Set(['node_modules', 'dist', 'build', 'out', 'coverage', 'vendor']);
const CODE = /\.(?:[cm]?[jt]sx?|vue|svelte|astro|mdx)$/;
const FILE = 'kubai-line';

const LATEST = 'npx kubai-icons-style@latest';

export class Problem extends Error {}
const pascal = (s) => s.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('');
const BY_COMPONENT = new Map(Object.keys(ICONS).flatMap((x) => [[pascal(x), x], [`${pascal(x)}Icon`, x]]));

function parseArgs(argv) {
  const o = {}, rest = [];
  for (let i = 0; i < argv.length; i++) {
    const m = /^--([a-z-]+)(?:=(.*))?$/.exec(argv[i]);
    if (!m) { rest.push(argv[i]); continue; }
    if (m[1] === 'dry-run' || m[1] === 'help') { o[m[1]] = true; continue; }
    if (!['corners', 'curves', 'spacing', 'ends', 'dir', 'out'].includes(m[1])) throw new Problem(`Unknown option --${m[1]}. See npx kubai-icons-style --help.`);
    const v = m[2] ?? argv[++i];
    if (v === undefined) throw new Problem(`--${m[1]} needs a value.`);
    o[m[1]] = v;
  }
  if (rest.length > 1) throw new Problem(`One value at a time, not ${rest.join(' ')}.`);
  return { ...o, value: rest[0] };
}
const percent = (v, what) => {
  const x = Number(v);
  if (v === '' || !(x >= 0 && x <= 100)) throw new Problem(`${what} goes from 0 to 100, not ${v}.`);
  return x;
};
/** The shape the options ask for, from the one the project has; null when they name none and it has none. */
function shapeOf(o, had, shapeAt) {
  let shape = had;
  if (o.value !== undefined) {
    if (!(o.value in NAMED) && !/^\d+(\.\d+)?$/.test(o.value)) throw new Problem(`No shape named ${o.value}: use 0 to 100, round, neutral, crisp or sharp.`);
    shape = shapeAt(NAMED[o.value] ?? percent(o.value, 'The shape'));
  }
  const own = {};
  if (o.corners !== undefined) own.corner = percent(o.corners, '--corners') / 100;
  if (o.curves !== undefined) own.smooth = percent(o.curves, '--curves') / 100;
  if (o.spacing !== undefined) own.space = percent(o.spacing, '--spacing') / 100;
  if (o.ends !== undefined) {
    if (o.ends !== 'round' && o.ends !== 'flat') throw new Problem(`--ends is round or flat, not ${o.ends}.`);
    own.cap = o.ends;
  }
  return Object.keys(own).length ? { ...(shape ?? shapeAt(0)), ...own } : shape;
}

/** The project's code files: what git tracks or would track, else every file outside build folders. */
function codeFiles(dir) {
  let list;
  try {
    list = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 }).split('\0').filter(Boolean);
  } catch { list = null; }
  if (!list?.length) {
    list = [];
    const walk = (d) => { for (const e of fs.readdirSync(path.join(dir, d), { withFileTypes: true })) if (e.isDirectory()) { if (!SKIP.has(e.name) && e.name[0] !== '.') walk(path.join(d, e.name)); } else if (e.isFile()) list.push(path.join(d, e.name)); };
    walk('');
  }
  return list.filter((f) => CODE.test(f) && !f.split(/[\\/]/).some((x) => SKIP.has(x))).map((f) => path.join(dir, f)).filter((f) => fs.existsSync(f));
}

// import { A, B as C } from "…", export { A } from "…" and import A from "…", of the line icons
// or of the file this command writes
const SOURCE = `(["'])((?:kubai-icons(?:-(?:${FRAMEWORKS.join('|')}))?)/line(?:/icons/([a-z0-9-]+))?|(?:[^"'\\n]*/)?${FILE}(?:/index)?(?:\\.[jt]s)?)\\3`;
const STATEMENT = new RegExp(`^([ \\t]*)(import|export)[ \\t]+(type[ \\t]+)?(\\{[^}]*\\}|[\\w$]+)[ \\t\\r\\n]*from[ \\t]*${SOURCE.replace(/\\3/g, '\\5')}([ \\t]*;)?`, 'gm');
// what the command cannot follow
const OTHER = new RegExp(`(?:import[ \\t]*\\*[ \\t]*as[ \\t]+[\\w$]+[ \\t]+from[ \\t]*|import\\([ \\t]*|require\\([ \\t]*)["'](kubai-icons(?:-(?:${FRAMEWORKS.join('|')}))?/line(?:/[^"']*)?)["']|from[ \\t]*["'](kubai-icons(?:-(?:${FRAMEWORKS.join('|')}))?/line/dynamic)["']`, 'g');

/** Every line icon import of a file: where it is, its names, and which package it is from (null: our own file). */
function importsOf(text) {
  return [...text.matchAll(STATEMENT)].map((m) => {
    const [all, indent, word, type, clause, quote, from, icon, semi] = m;
    const pkg = from.startsWith('kubai-icons') && !from.includes(FILE) ? from.split('/')[0] : null;
    const specs = clause[0] === '{'
      ? clause.slice(1, -1).split(',').map((x) => x.trim()).filter(Boolean).map((x) => { const [, t, name, as] = /^(type\s+)?([\w$]+)(?:\s+as\s+([\w$]+))?$/.exec(x) ?? [, , x]; return { type: Boolean(t || type), name: icon && name === 'default' ? pascal(icon) : name, as: as ?? name }; })
      : icon ? [{ name: pascal(icon), as: clause }] : null;
    return { at: m.index, all, indent, word, type, quote, from, pkg, own: Boolean(icon), semi: semi ?? '', specs, braces: clause[0] === '{' };
  }).filter((x) => x.specs);
}
const isIcon = (x) => !x.type && BY_COMPONENT.has(x.name);
const list = (specs) => specs.map((x) => `${x.type ? 'type ' : ''}${x.name}${x.as !== x.name ? ` as ${x.as}` : ''}`).join(', ');
// One import per icon, from a file of its own.
const each = (x, specs, pkg) => specs.map((y) => `${x.indent}${x.word} ${x.word === 'export' ? `{ default as ${y.as} }` : y.as} from ${x.quote}${pkg}/line/icons/${BY_COMPONENT.get(y.name)}${x.quote}${x.semi}`).join('\n');
const statement = (x, specs, from) => `${x.indent}${x.word} { ${list(specs)} } from ${x.quote}${from}${x.quote}${x.semi}`;

/** The folder a package is installed in, looking up from dir. */
function installed(dir, pkg) {
  for (let d = fs.realpathSync(dir); ; d = path.dirname(d)) {
    const at = path.join(d, 'node_modules', pkg);
    if (fs.existsSync(path.join(at, 'package.json'))) return fs.realpathSync(at);
    if (path.dirname(d) === d) return null;
  }
}

const HEAD = '// Kubai line icons in this project\'s shape. Made by `npx kubai-icons-style`; run it again to change them.\n// Free to use in any product, not to publish as an icon library: https://github.com/kubai087/kubai-icons/blob/master/licenses/LICENSE-ENGINE';
const settingsOf = (text) => { const m = /^\/\/ kubai-icons: (\{.*\})$/m.exec(text); return m ? JSON.parse(m[1]) : null; };

/**
 * The files that hold the icons: { name: text }, names relative to the project's own file. An icon the
 * engine fails to draw in the shape is written round, and its name added to failed: the others still change.
 */
function write(framework, icons, settings, engine, ts, failed) {
  const top = `/* eslint-disable */\n${ts ? '// @ts-nocheck\n' : ''}${HEAD}\n// kubai-icons: ${JSON.stringify(settings)}\n`;
  const shaped = (name) => {
    try { return engine.shapeIcon(name, settings.shape); } catch { failed.push(name); return engine.shapeIcon(name, engine.shapeAt(0)); }
  };
  const data = (name) => {
    const [fx, tone] = ICONS[name];
    return `{ name: ${JSON.stringify(name)}, viewBox: "0 0 24 24", style: "line", tap: false,${tone ? ` tone: ${JSON.stringify(tone)},` : ''} markup: "", line: ${JSON.stringify({ w: {}, fx, ...shaped(name) })} }`;
  };
  const files = {};
  if (framework === 'svelte') {
    for (const name of icons) files[`${pascal(name)}.svelte`] = `<script>\n  import { KubaiIcon } from "kubai-icons-svelte";\n  const icon = ${data(name).replace(/<\//g, '<\\/')};\n  let { active = $bindable(), ...props } = $props();\n</script>\n<KubaiIcon {...props} bind:active {icon} />\n`;
    files[`index.${ts ? 'ts' : 'js'}`] = top + icons.map((x) => `export { default as ${pascal(x)}, default as ${pascal(x)}Icon } from "./${pascal(x)}.svelte";\n`).join('');
    return files;
  }
  let text = framework.startsWith('react') ? `"use client";\n${top}` : top;
  if (framework !== 'core') text += `import { createKubaiIcon } from "kubai-icons-${framework}";\n`;
  text += '\n';
  for (const name of icons) {
    const P = pascal(name);
    text += framework === 'core' ? `export const ${P} = ${data(name)};\n` : `export const ${P} = /* @__PURE__ */ createKubaiIcon("${P}", ${data(name)});\n`;
  }
  files[''] = text + `export { ${icons.map((x) => `${pascal(x)} as ${pascal(x)}Icon`).join(', ')} };\n`;
  return files;
}

async function style(o, log) {
  const dir = path.resolve(o.dir ?? '.');
  if (!fs.existsSync(dir)) throw new Problem(`There is no folder ${dir}.`);
  const files = codeFiles(dir).map((file) => ({ file, text: fs.readFileSync(file, 'utf8') }));
  // The file made before, wherever it is now.
  const madeAt = files.find((f) => /^\/\/ kubai-icons: \{/m.test(f.text) && f.text.includes(HEAD));
  const had = madeAt && settingsOf(madeAt.text);
  const inside = (f) => madeAt && (f.file === madeAt.file || (had.framework === 'svelte' && path.dirname(f.file) === path.dirname(madeAt.file)));
  const users = files.filter((f) => !inside(f)).map((f) => ({ ...f, imports: importsOf(f.text).filter((x) => x.pkg || madeAt).map((x) => ({ ...x, icons: x.specs.filter(isIcon), rest: x.specs.filter((y) => !isIcon(y)) })).filter((x) => x.icons.length) })).filter((f) => f.imports.length);
  const others = files.filter((f) => !inside(f)).flatMap((f) => [...f.text.matchAll(OTHER)].map((m) => `${path.relative(dir, f.file)}: ${m[1] ?? m[2]}`));

  const frameworks = new Set([...(had ? [had.framework] : []), ...users.flatMap((f) => f.imports.flatMap((x) => (x.pkg ? [x.pkg.slice('kubai-icons-'.length) || 'core'] : [])))]);
  if (frameworks.size > 1) throw new Problem(`This folder uses line icons for ${[...frameworks].join(' and ')}. Run the command in one package at a time, or name it with --dir.`);
  const [framework] = frameworks;
  const icons = [...new Set(users.flatMap((f) => f.imports.flatMap((x) => x.icons.map((y) => BY_COMPONENT.get(y.name)))))].sort();
  const warn = () => { if (others.length) log(`\nThese load line icons in a way this command can't change, and keep the round shape:\n${others.map((x) => `  ${x}`).join('\n')}`); };
  if (!framework || !icons.length) { warn(); throw new Problem(`No line icon imports found in ${dir}. They look like: import { Folder } from "kubai-icons-react/line"`); }
  const pkg = framework === 'core' ? 'kubai-icons' : `kubai-icons-${framework}`;

  // React Native's bundler keeps every icon behind an import by name, so a project that imports them one
  // at a time gets its imports back that way. The file made says so.
  const single = framework === 'react-native' && Boolean(had?.single || users.some((f) => f.imports.some((x) => x.own)));

  const engine = await import('./engine.js');
  const shape = shapeOf(o, had?.shape ?? null, engine.shapeAt);
  if (!shape) throw new Problem('Which shape? For example: npx kubai-icons-style 50, or sharp. See npx kubai-icons-style --help.');
  const round = shape.corner === 1 && shape.smooth === 1 && shape.space === 1 && shape.cap === 'round';

  // where the icons go
  const ts = fs.existsSync(path.join(dir, 'tsconfig.json')) && (!madeAt || madeAt.file.endsWith('.ts')), ext = ts ? 'ts' : 'js';
  const svelte = framework === 'svelte';
  const base = o.out ? path.resolve(dir, o.out).replace(/(?:\/index)?\.[jt]s$/, '') : madeAt ? (svelte ? path.dirname(madeAt.file) : madeAt.file.replace(/\.[jt]s$/, '')) : path.join(dir, fs.existsSync(path.join(dir, 'src')) ? 'src' : '', FILE);
  if (path.basename(base) !== FILE) throw new Problem(`--out must be named ${FILE}, for example src/icons/${FILE}.${ext}.`);
  const main = svelte ? path.join(base, `index.${ext}`) : `${base}.${ext}`;
  const known = madeAt ? new Set([madeAt.file]) : new Set();
  if (!round && !known.has(main) && fs.existsSync(main)) throw new Problem(`${path.relative(dir, main)} exists and was not made by this command. Choose another place with --out.`);
  const nodenext = ts && /"module(?:Resolution)?"\s*:\s*"node(?:16|18|20|next)"/i.test(fs.readFileSync(path.join(dir, 'tsconfig.json'), 'utf8'));
  const link = (from) => { const r = path.relative(path.dirname(from), svelte ? path.join(base, `index.js`) : `${base}.js`).split(path.sep).join('/'), rel = r[0] === '.' ? r : `./${r}`; return !ts || nodenext ? rel : rel.replace(/(?:\/index)?\.js$/, ''); };

  const at = installed(dir, pkg);
  let newer = [];
  if (!round) {
    const core = at && (pkg === 'kubai-icons' ? at : installed(at, 'kubai-icons'));
    if (!at) throw new Problem(`${pkg} is not installed in ${dir}. Install it first: npm i ${pkg}@latest`);
    if (!core || !fs.readFileSync(path.join(core, 'dist/line.js'), 'utf8').includes('shapedMarkup')) throw new Problem(`${pkg} is too old to show other shapes. Update it first: npm i ${pkg}@latest`);
    // Icons the project's package has and this engine does not know yet: they are newer than it.
    const has = new Set(JSON.parse(fs.readFileSync(path.join(core, 'dist/line/icons.json'), 'utf8')).flatMap((x) => [pascal(x.name), `${pascal(x.name)}Icon`]));
    newer = [...new Set(users.flatMap((f) => f.imports.flatMap((x) => x.rest.filter((y) => !y.type && has.has(y.name)).map((y) => y.name))))].sort();
  }

  // the changes, all worked out before any is made
  const changes = [];
  for (const f of users) {
    let text = f.text;
    const back = [];
    for (const x of [...f.imports].reverse()) {
      const target = round ? `${pkg}/line` : link(f.file);
      if (x.pkg === null && x.from === target) continue;
      // an import of our own file through another path (an alias) stays as it is written
      if (x.pkg === null && !round && madeAt?.file === main) continue;
      if (round && single && x.pkg === null) {
        text = text.slice(0, x.at) + [each(x, x.icons, pkg), ...(x.rest.length ? [statement(x, x.rest, `${pkg}/line`)] : [])].join('\n') + text.slice(x.at + x.all.length);
        continue;
      }
      // an import of icons only keeps its layout: just where it is from changes
      const next = !x.rest.length && x.braces && !x.own ? x.all.replace(`${x.quote}${x.from}${x.quote}`, `${x.quote}${target}${x.quote}`) : [statement(x, x.icons, target), ...(x.rest.length ? [statement(x, x.rest, round && x.pkg === null ? `${pkg}/line` : x.from)] : [])].join('\n');
      text = text.slice(0, x.at) + next + text.slice(x.at + x.all.length);
      if (round) back.push(next);
    }
    // An import split in two when the icons moved out is made one again.
    for (const own of back) {
      const at = text.indexOf(own) + own.length, [, gap = '', after = ''] = /^(\r?\n)(.*)/.exec(text.slice(at)) ?? [], [a, b] = [importsOf(own)[0], importsOf(after)[0]];
      if (a && b && b.all === after && a.word === b.word && a.from === b.from && a.quote === b.quote && !b.specs.some(isIcon)) text = text.slice(0, at - own.length) + statement(a, [...a.specs, ...b.specs], a.from) + text.slice(at + gap.length + after.length);
    }
    if (text !== f.text) changes.push({ file: f.file, text });
  }
  const failed = [], made = round ? {} : write(framework, icons, { framework, shape, engine: engine.ENGINE_VERSION, ...(single ? { single } : {}) }, engine, ts, failed);
  const written = Object.entries(made).map(([name, text]) => ({ file: svelte ? path.join(base, name) : main, text }));
  const kept = new Set(written.map((w) => w.file));
  const stale = madeAt ? files.filter((f) => inside(f) && !kept.has(f.file)).map((f) => f.file) : [];

  if (!o['dry-run']) {
    for (const w of [...written, ...changes]) { fs.mkdirSync(path.dirname(w.file), { recursive: true }); fs.writeFileSync(w.file, w.text); }
    for (const f of stale) fs.rmSync(f);
    if (stale.length && svelte && round && !fs.readdirSync(base).length) fs.rmdirSync(base);
  }
  const say = (n, what) => `${n} ${what}${n === 1 ? '' : 's'}`, would = o['dry-run'] ? 'Would draw' : 'Drew';
  if (round) log(`${o['dry-run'] ? 'Would put' : 'Put'} ${say(icons.length, 'line icon')} back to the round shape of ${pkg}.`);
  else log(`${would} ${say(icons.length - failed.length, 'line icon')} in ${path.relative(dir, svelte ? base : main)}: corners ${Math.round(shape.corner * 100)}, curves ${Math.round(shape.smooth * 100)}, spacing ${Math.round(shape.space * 100)}, ${shape.cap} ends (style engine ${engine.ENGINE_VERSION}).`);
  if (changes.length) log(`${o['dry-run'] ? 'Would change' : 'Changed'} the imports in ${say(changes.length, 'file')}:\n${changes.map((c) => `  ${path.relative(dir, c.file)}`).join('\n')}`);
  if (!round && !had && !o['dry-run']) log('\nRun npx kubai-icons-style again after you import more line icons.');
  if (failed.length) log(`\nThe style engine could not draw these icons in this shape, and they keep the round one:\n${failed.map((x) => `  ${pascal(x)}`).join('\n')}\nPlease report them: https://github.com/kubai087/kubai-icons/issues`);
  if (newer.length) log(`\nThese icons are newer than this version of the style engine, and keep the round shape:\n${newer.map((x) => `  ${x}`).join('\n')}\nRun ${LATEST} to draw them.`);
  warn();
}

/** Runs the command with its arguments; throws a Problem for the user to read. */
export async function run(argv, log = console.log) {
  if (argv.includes('--help') || argv[0] === 'help') { log(HELP); return; }
  await style(parseArgs(argv), log);
}
