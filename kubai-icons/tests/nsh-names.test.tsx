import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { pascal } from '../site/src/lib/icons';

// The site shows TSX for each icon in Native Shell apps, so its names must be the ones that
// packages/nsh/generate.mjs writes, and no two icons of a style may share one.
describe('NSH names', () => {
  const generator = fs.readFileSync(path.resolve('packages/nsh/generate.mjs'), 'utf8');
  const source = (name: string) => generator.match(new RegExp(`^const ${name} = (.+);$`, 'm'))![1];
  const nshName = new Function(`const camel = ${source('camel')}; return ${source('pascal')};`)() as (name: string) => string;
  it.each(['icons', 'icons-duotone', 'icons-line'])('match the package: %s', (dir) => {
    const names = fs.readdirSync(path.resolve(dir)).map((file) => file.replace(/\.\w+$/, ''));
    expect(names.length).toBeGreaterThan(500);
    expect(names.filter((name) => pascal(name) !== nshName(name))).toEqual([]);
    expect(new Set(names.map(pascal)).size).toBe(names.length);
  });
});
