import { describe, expect, it } from 'vitest';
import { eachIcon, searchIcons } from '../site/src/components/search/search-data';
import { Code, Title } from '../site/src/components/docs/prose';
import { CONTENT_PAGES } from '../site/src/lib/content-pages';
import { DOCS } from '../site/src/lib/docs-list';
import { docOutline } from '../site/src/lib/docs-outline';
import { fold, indexDocs, nearest, searchDocs, wordsOf, type DocText } from '../site/src/lib/docs-search';
import { prepare, type IconMeta } from '../site/src/lib/icons';

const page = (title: string, sections: [string, string, string?][], summary = ''): DocText => ({
  href: `/docs/${title.toLowerCase().replace(/\W+/g, '-')}/`, title, group: 'Guides', summary, about: summary,
  sections: [{ h: '', text: '', code: '' }, ...sections.map(([h, text, code = '']) => ({ h, text, code }))],
});
const pages = [
  page('React', [['Install', 'Add the package with npm.', 'npm install kubai-icons-react'], ['Color', 'Every icon takes a color.']], 'Animated React components.'),
  page('Accessibility', [['Reduced motion', 'The animation stays off when the system asks for less motion.'], ['Labels', 'Give an icon a title in React.']], 'Names for screen readers.'),
  page('自定义', [['颜色', '图标的所有颜色都由同一个主色计算得出。'], ['大小', '通过 size 设置图标的大小。']], '修改图标的颜色和大小。'),
];
const index = indexDocs({ lang: 'en', pages });
const titles = (q: string) => searchDocs(index, q).map((r) => r.title.map((p) => p.text).join(''));
const marked = (q: string) => searchDocs(index, q)[0].passage.filter((p) => p.hit).map((p) => p.text);

describe('docs search', () => {
  it('compares text without case, accents or full-width letters', () => expect(fold('Icône ＲＥＡＣＴ')).toBe('icone react'));
  it('puts the page named for a word first', () => expect(titles('react')).toEqual(['React', 'Accessibility']));
  it('puts the page called exactly that ahead of longer names', () => {
    const two = indexDocs({ lang: 'en', pages: [page('React Native', [['React', 'React and more React.']], 'React for phones, by React.'), pages[0]] });
    expect(searchDocs(two, 'react').map((r) => r.href)).toEqual(['/docs/react/', '/docs/react-native/']);
  });
  it('matches the word still being typed', () => expect(titles('acces')).toEqual(['Accessibility']));
  it('leads to the section the words are in', () => {
    const [first] = searchDocs(index, 'reduced motion');
    expect(first).toMatchObject({ href: '/docs/accessibility/', heading: 'Reduced motion', section: 1, complete: true });
    expect(marked('less motion')).toContain('less');
  });
  it('finds a word with a letter missing', () => expect(marked('anmation')).toEqual(['animation']));
  it('finds Chinese inside a run of text, and beside a Latin word', () => {
    expect(titles('主色')).toEqual(['自定义']);
    expect(titles('size图标')[0]).toBe('自定义');
    expect(marked('主色')).toEqual(['主色']);
  });
  it('finds nothing for a word that is not there', () => { expect(titles('qzxv')).toEqual([]); expect(titles('  ')).toEqual([]); });
  it('keeps the passage as it is written', () => {
    const text = `${'Some words before it. '.repeat(20)}The Needle is here. ${'And more after. '.repeat(20)}`;
    const parts = searchDocs(indexDocs({ lang: 'en', pages: [page('Long', [['Part', text]])] }), 'needle')[0].passage;
    expect(parts.filter((p) => p.hit)).toEqual([{ text: 'Needle', hit: true }]);
    expect(text).toContain(parts.filter((p) => p.text !== '…').map((p) => p.text).join(''));
  });
  it('suggests the nearest words only for one that is not there', () => {
    const words = wordsOf(['calendar lock heart']);
    expect(nearest(words, 'calender')).toEqual(['calendar']);
    expect(nearest(words, 'calen')).toEqual([]);
  });
});

describe('docs text', () => {
  it('cuts a page at its headings and keeps code apart', () => {
    const outline = docOutline(<><Title lead={<>For <code>React</code> apps.</>}>React</Title><p>First.</p><p>Second.</p><h2>Install</h2><Code lang="bash" code="npm install" /><p>Then <a href="/">import</a> it.</p></>);
    expect(outline).toEqual({ lead: 'For React apps.', sections: [{ h: '', text: 'First. Second.', code: '' }, { h: 'Install', text: 'Then import it.', code: 'npm install' }] });
  });
  it('has text for every page in the docs menu', () => {
    const empty = DOCS.flatMap((g) => g.items).filter(({ href }) => {
      const Page = CONTENT_PAGES[href.slice(1, -1)].default;
      return !docOutline(Page({ locale: 'en' })).sections.some((s) => s.text);
    });
    expect(empty.map((i) => i.href)).toEqual([]);
  });
});

describe('icons in the site search', () => {
  const icon = (name: string, style?: 'line' | 'duotone') => ({ name, category: 'arrows', tags: [], ...(style && { style }) }) as unknown as IconMeta;
  const lists = { icons: [icon('arrow-down'), icon('lock')], duotone: [icon('lock', 'duotone')], line: [icon('a-arrow-down', 'line'), icon('arrow-down-to-line', 'line'), icon('lock', 'line')] } as unknown as Parameters<typeof eachIcon>[0];
  const found = (q: string) => { const icons = prepare(eachIcon(lists, 'layered'), {}); return searchIcons(icons, q, () => wordsOf(icons.map((i) => i.nameWords.join(' ')))).map((i) => i.name); };
  it('lists each icon once, in the chosen style where it has one', () => {
    expect(eachIcon(lists, 'line').map((i) => i.name).sort()).toEqual(['a-arrow-down', 'arrow-down', 'arrow-down-to-line', 'lock']);
    expect(eachIcon(lists, 'duotone').find((i) => i.name === 'lock')?.style).toBe('duotone');
  });
  it('puts names that begin with the query first, the exact one ahead', () => expect(found('arrow down')).toEqual(['arrow-down', 'arrow-down-to-line', 'a-arrow-down']));
  it('corrects a misspelled name', () => expect(found('lokc')).toEqual(['lock']));
});
