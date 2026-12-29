import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { dartCase } from '../site/src/lib/icons';
import { dartName } from '../tools/flutter.mjs';

// The site shows Flutter code for each icon, so its names must be the generated constants.
describe('Dart names', () => {
  const names = ['icons', 'icons-duotone', 'icons-line'].flatMap((dir) => fs.readdirSync(path.resolve(dir))).map((file) => file.replace(/\.\w+$/, ''));
  it('match the Flutter package', () => {
    expect(names.length).toBeGreaterThan(3000);
    expect(names.filter((name) => dartCase(name) !== dartName(name))).toEqual([]);
  });
});
