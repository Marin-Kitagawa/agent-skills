// Every badge in the icon index needs a name: the site shows it beside the icon's own name and
// searches by it, in each language.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { LANGUAGES, loadMessages, type Locale } from '../site/src/lib/i18n';
import { hasBadgeName, localBadgeName, localName, prepare, searchObjects, withLocalWords, type IconIndex, type IconMeta } from '../site/src/lib/icons';

const read = (file: string) => JSON.parse(fs.readFileSync(path.resolve('site/public/data', file), 'utf8'));
const index: IconIndex = read('index.json');
const styles = { layered: index.icons, duotone: index.duotone, line: index.line };
const all = Object.values(styles).flat();
const unknown: IconMeta = { name: 'folder-unheard-of', category: 'files', tags: [], base: 'folder', badge: 'unheard-of' };

it.each(Object.entries(styles))('every badge has a name, %s', (_, icons) => {
  const badges = new Set(icons.filter((i) => i.base).map((i) => i.badge ?? 'off'));
  expect(badges.size).toBeGreaterThan(0);
  expect([...badges].filter((badge) => !hasBadgeName(badge))).toEqual([]);
});

it('every icon has a Chinese name, also in the styles with icons of their own', () => {
  const keywords = withLocalWords(read('keywords.json'));
  // The Greek letter has the same name in Chinese.
  expect(all.filter((i) => !localName(i, keywords, 'zh') && i.name !== 'lambda').map((i) => i.name)).toEqual([]);
  const line = index.line.find((i) => i.name === 'arrow-big-down-dash')!;
  expect(searchObjects(prepare([line], keywords, 'zh'), '粗向下箭头')).toHaveLength(1);
});

describe.each(LANGUAGES.map((l) => l.code))('%s', (locale: Locale) => {
  const keywords = withLocalWords(read('keywords.json'), locale === 'en' || locale === 'zh' ? undefined : read(`keywords/${locale}.json`));

  it('prepares and names every icon', async () => {
    await loadMessages(locale);
    for (const icons of Object.values(styles)) {
      const list = prepare(icons, keywords, locale);
      expect(list).toHaveLength(icons.length);
      expect(searchObjects(list, '').length).toBeGreaterThan(0);
    }
    expect(all.filter((i) => localName(i, keywords, locale)?.includes('undefined')).map((i) => i.name)).toEqual([]);
  });

  it('falls back to the id of a badge without a name', () => {
    expect(localBadgeName(unknown, locale)).toBe('unheard-of');
    expect(localName(unknown, keywords, locale)).toMatch(/ · unheard-of$/);
    expect(prepare([unknown], keywords, locale)).toHaveLength(1);
  });
});
