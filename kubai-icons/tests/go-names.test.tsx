import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { goName } from '../site/src/lib/icons';

// The site shows Go code for each icon, so its names must be the generated functions.
const read = (file: string) => fs.readFileSync(path.resolve(file), 'utf8');
const styles = {
  layered: [...read('packages/mygo/all/all_gen.go').matchAll(/^\t\{"([^"]+)", .*kubai\.(\w+)\},$/gm)].map(([, name, fn]) => [name, fn]),
  duotone: [...read('packages/mygo/duotone/icons_gen.go').matchAll(/^\/\/ (\w+) returns the (\S+) icon\.$/gm)].map(([, fn, name]) => [name, fn]),
  line: [...read('packages/mygo/line/icons_gen.go').matchAll(/^\/\/ (\w+) returns the (\S+) icon\.$/gm)].map(([, fn, name]) => [name, fn]),
};

describe.each(Object.entries(styles))('Go names, %s', (style, entries) => {
  it('lists the icons', () => expect(entries.length).toBeGreaterThan(style === 'layered' ? 3000 : 800));
  it('match the generated functions', () => {
    expect(entries.filter(([name, fn]) => goName(name) !== fn).map(([name, fn]) => `${name}: ${goName(name)} ≠ ${fn}`)).toEqual([]);
  });
});
