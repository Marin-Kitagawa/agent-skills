import { describe, expect, it } from 'vitest';
import { highlightSnippet } from '../site/src/lib/highlight-snippet';

/** The text a reader sees and copies by hand: the HTML without its tags. */
const plain = (html: string) => html.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

describe('highlightSnippet', () => {
  it.each([
    'import { Folder } from "kubai-icons-react";\n\n<Folder size={32} color="#22C55E" />',
    '<script setup>\nimport { Folder } from "kubai-icons-vue";\n</script>\n\n<template>\n  <Folder :size="32" :stroke-width="1.75" />\n</template>',
    'KubaiLineIcon(.folder, size: 32, variant: .fill, color: Color(red: 0.1, green: 0.5, blue: 1))',
    'line.Folder().View(c, line.Options{Size: 32, Color: ui.Hex("#22C55E"), SemanticBadge: true})',
    'a < b && c > d',
    'use nsh_core::prelude::*;\n\nline_icon()\n    .icon(line::trash())\n    .color(Some(Hsla::from(rgb(0x22C55E))))',
  ])('keeps the code as it is: %s', (code) => expect(plain(highlightSnippet(code))).toBe(code));

  it('colours keywords, tags, attributes, strings and numbers', () => {
    expect(highlightSnippet('import "x"')).toBe('<span class="tk-keyword">import</span> <span class="tk-string">"x"</span>');
    expect(highlightSnippet('<Folder size={32}')).toBe('<span class="tk-punct">&lt;</span><span class="tk-tag">Folder</span> <span class="tk-attr">size</span>={<span class="tk-constant">32</span>}');
  });

  it('colours a Rust function named as a keyword as a function', () => expect(highlightSnippet('Hsla::from(')).toBe('Hsla::<span class="tk-function">from</span>('));

  it('escapes markup inside strings', () => expect(highlightSnippet('"<img>"')).toBe('<span class="tk-string">"&lt;img&gt;"</span>'));
});
