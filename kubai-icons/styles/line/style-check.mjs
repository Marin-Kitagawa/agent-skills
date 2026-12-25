#!/usr/bin/env node
// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// The self-check for the styles of styles.mjs: runs check.mjs --style for round (the set as
// designed) and each style asked for, in turn, and compares each style with round. What a
// style finds that round does not is what the style breaks; what round finds too was there before.
//   node style-check.mjs [--styles neutral,crisp,sharp] [--only a,b] [--reuse]
// --reuse reads the findings of an earlier run instead of checking again.
// Writes check-out/styles/style-check.md: per style the findings and icons, how many are new
// against round by rule, and every new finding.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { STYLES } from './styles.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const asked = (opt('--styles') || Object.keys(STYLES).filter((s) => s !== 'round').join(',')).split(',').filter(Boolean);
for (const s of asked) if (!(s in STYLES)) throw new Error(`No style named ${s} in styles.mjs.`);
const styles = ['round', ...asked.filter((s) => s !== 'round')];
const only = opt('--only');
const dirOf = (s) => path.join(here, 'check-out', `style-${s}`);

// check.mjs exits 1 when it finds anything: that is a result here, not a failure
const run = (s) => new Promise((done, fail) => {
  const p = spawn('node', [path.join(here, 'check.mjs'), '--style', s, ...(only ? ['--only', only] : [])], { stdio: ['ignore', 'ignore', 'inherit'] });
  p.on('exit', (code) => (fs.existsSync(path.join(dirOf(s), 'findings.md')) && code <= 1 ? done() : fail(new Error(`check.mjs --style ${s} stopped (${code})`))));
});
if (!args.includes('--reuse')) {
  for (const s of styles) fs.rmSync(path.join(dirOf(s), 'findings.md'), { force: true });
  // one at a time: several headless Chromes rendering the whole set at once can fail
  for (const s of styles) await run(s);
}

// findings.md lines: - `icon` where **rule**: text
const read = (s) => fs.readFileSync(path.join(dirOf(s), 'findings.md'), 'utf8').split('\n')
  .map((line) => line.match(/^- `([^`\s]+)[^`]*`\s*(\S*)\s*\*\*(\w+)\*\*: (.*)$/)).filter(Boolean)
  .map(([line, icon, where, rule, text]) => ({ line, icon, where, rule, text, key: `${icon} ${rule}` }));
const found = Object.fromEntries(styles.map((s) => [s, read(s)]));
const base = new Set(found.round.map((f) => f.key));
const icons = (list) => new Set(list.map((f) => f.icon)).size;
const rules = [...new Set(styles.flatMap((s) => found[s].map((f) => f.rule)))].sort();

const lines = [
  '# Style check',
  '',
  'Each style is checked as check.mjs checks the set (check.mjs --style), with two more checks: hand (rounded corners drawn by hand, which no style changes) and tint (the closing line of an open shell\'s fill shows in solid-tint). A finding is new when round does not have the same rule on the same icon.',
  '',
  'In a style, pixel, keyline, size and weight measure what the style does by its own rules as part of the style: layers the fit made smaller are not held to whole pixels, what sharpening adds and what the fit took are taken off before a side is compared with the key shape, the least size follows the fit scale, and ink shares are compared with round\'s measured shares. The exact terms are in each style\'s findings.md (本风格下的检查口径) and in the legend of check.mjs. Round is checked as designed.',
  '',
  '| Style | Findings | Icons | New findings | New icons |', '|---|---|---|---|---|',
  ...styles.map((s) => {
    const fresh = found[s].filter((f) => !base.has(f.key));
    return `| ${s} | ${found[s].length} | ${icons(found[s])} | ${s === 'round' ? '-' : fresh.length} | ${s === 'round' ? '-' : icons(fresh)} |`;
  }),
  '',
  '## Icons by rule',
  '',
  'Icons with the rule in each style; for the styles, those new against round in brackets.',
  '',
  `| Rule | ${styles.join(' | ')} |`, `|---|${styles.map(() => '---').join('|')}|`,
  ...rules.map((r) => `| ${r} | ${styles.map((s) => {
    const list = found[s].filter((f) => f.rule === r), fresh = list.filter((f) => !base.has(f.key));
    return s === 'round' ? `${icons(list)}` : `${icons(list)} (${icons(fresh)})`;
  }).join(' | ')} |`),
  ...asked.filter((s) => s !== 'round').flatMap((s) => {
    const fresh = found[s].filter((f) => !base.has(f.key));
    return ['', `## New in ${s}`, '', ...(fresh.length ? rules.flatMap((r) => {
      const list = fresh.filter((f) => f.rule === r);
      return list.length ? [`### ${r} (${icons(list)})`, '', ...list.map((f) => f.line), ''] : [];
    }) : ['None.'])];
  })
];
fs.mkdirSync(path.join(here, 'check-out', 'styles'), { recursive: true });
const file = path.join(here, 'check-out', 'styles', 'style-check.md');
fs.writeFileSync(file, lines.join('\n') + '\n');
console.log(lines.slice(6, 8 + styles.length).join('\n'));
console.log(path.relative(process.cwd(), file));
