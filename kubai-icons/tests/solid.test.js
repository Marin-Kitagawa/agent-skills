import fs from 'node:fs';
import { transformSync } from '@babel/core';
import solidPreset from 'babel-preset-solid';
import { build } from 'esbuild';
import { JSDOM } from 'jsdom';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

// The "solid" condition is compiled the way a Solid app's Vite or Babel setup would.
const compile = (source, filename, generate) => transformSync(source, {
  filename, configFile: false, babelrc: false,
  presets: [[solidPreset, { generate, hydratable: true }]]
}).code;

const versions = [
  { version: '1.9.0', alias: { 'solid-js': 'solid-js-min' } },
  { version: '1.9.20' }
];

describe.each(versions.flatMap((v) => [{ ...v, mode: 'compiled' }, { ...v, mode: 'solid condition' }]))('kubai-icons-solid v$version ($mode)', ({ alias, mode }) => {
  const entry = 'kubai-icons-solid';
  const source = mode === 'solid condition';
  let server, browserCode, dom;

  async function bundle(platform, contents) {
    const generate = platform === 'node' ? 'ssr' : 'dom';
    const result = await build({
      stdin: { contents, resolveDir: process.cwd() },
      bundle: true,
      write: false,
      platform,
      alias,
      conditions: source ? ['solid'] : [],
      plugins: source ? [{
        name: 'solid-app-compiler',
        setup(b) {
          b.onLoad({ filter: /\.jsx$/ }, (args) => ({
            contents: compile(fs.readFileSync(args.path, 'utf8'), args.path, generate),
            loader: 'js'
          }));
        }
      }] : [],
      format: platform === 'node' ? 'esm' : 'iife',
      globalName: 'kubaiFixture'
    });
    // esbuild labels each bundled module with its path, which shows the condition picked the JSX source.
    const modules = result.outputFiles[0].text.match(/(create|dynamic)\.(jsx|dom\.js|ssr\.js)/g);
    expect(new Set(modules)).toEqual(new Set(source ? ['create.jsx', 'dynamic.jsx'] : [`create.${generate}.js`, `dynamic.${generate}.js`]));
    return result.outputFiles[0].text;
  }

  beforeAll(async () => {
    const classes = "class: 'example', classList: { highlighted: true }";
    const shared = `
      import { createComponent } from 'solid-js';
      import Folder from '${entry}/icons/folder';
      const folderProps = { size: 32, color: 'tomato', title: 'Files < more', ${classes} };
    `;
    const [serverCode, clientCode] = await Promise.all([
      bundle('node', shared + `
        import { renderToString, generateHydrationScript } from 'solid-js/web';
        import { Folder as NamedFolder, FolderIcon } from '${entry}';
        import { Folder as DuotoneFolder } from '${entry}/duotone';
        import Lock from '${entry}/line/icons/lock';
        import { DynamicIcon } from '${entry}/line/dynamic';
        export const exportsMatch = NamedFolder === Folder && FolderIcon === Folder;
        export const markup = renderToString(() => createComponent(Folder, folderProps));
        export const repeated = renderToString(() => [
          createComponent(Folder, {}), createComponent(Folder, {})
        ]);
        export const styles = renderToString(() => [
          createComponent(DuotoneFolder, {}), createComponent(Lock, { strokeWidth: 3 })
        ]);
        export const fallback = renderToString(() => createComponent(DynamicIcon, { name: 'lock', size: 28 }));
        export const bootstrap = generateHydrationScript();
      `),
      bundle('browser', shared + `
        import { createSignal } from 'solid-js';
        import { hydrate, render } from 'solid-js/web';
        import Bookmark from '${entry}/icons/bookmark';
        import { DynamicIcon } from '${entry}/line/dynamic';
        export function hydrateFolder(host, onRef) {
          return hydrate(() => createComponent(Folder, { ...folderProps, ref: onRef }), host);
        }
        export function mount(host, onActiveChange) {
          let setSize, setHover, setTitle;
          const dispose = render(() => {
            const [size, updateSize] = createSignal(24);
            const [hover, updateHover] = createSignal(false);
            const [title, updateTitle] = createSignal(undefined);
            setSize = updateSize;
            setHover = updateHover;
            setTitle = updateTitle;
            return [
              createComponent(Folder, {
                ${classes},
                get size() { return size(); },
                get hover() { return hover(); },
                get title() { return title(); }
              }),
              createComponent(Bookmark, { trigger: 'parent', onActiveChange })
            ];
          }, host);
          return { setSize, setHover, setTitle, dispose };
        }
        export function hydrateDynamic(host) {
          let setName;
          const dispose = hydrate(() => {
            const [name, updateName] = createSignal('lock');
            setName = updateName;
            return createComponent(DynamicIcon, { get name() { return name(); }, size: 28 });
          }, host);
          return { setName, dispose };
        }
      `)
    ]);
    server = await import(`data:text/javascript;base64,${Buffer.from(serverCode).toString('base64')}`);
    browserCode = clientCode + '\n globalThis.kubaiFixture = kubaiFixture;';
  });

  function browser(markup = '') {
    dom = new JSDOM(`${server.bootstrap}<main data-kubai-trigger>${markup}</main>`, {
      pretendToBeVisual: true, runScripts: 'dangerously'
    });
    dom.window.eval(browserCode);
    return { app: dom.window.kubaiFixture, host: dom.window.document.querySelector('main') };
  }

  afterEach(() => dom?.window.close());

  it('renders all styles and gives repeated instances distinct SVG mask IDs', () => {
    expect(server.exportsMatch).toBe(true);
    expect(server.markup).toContain('width="32"');
    expect(server.markup).toContain('role="img"');
    expect(server.markup).toContain('color:tomato');
    expect(server.markup).toContain('kubai-icon-folder example');
    expect(server.markup).toContain('highlighted');
    expect(server.markup).toContain('<title>Files &lt; more</title>');
    expect(server.repeated).not.toContain('__K__');
    const ids = Array.from(server.repeated.matchAll(/<mask id="([^"]+)"/g), ([, id]) => id);
    expect(ids.length).toBeGreaterThan(1);
    expect(new Set(ids).size).toBe(ids.length);
    expect(server.styles).toContain('kubai-duotone');
    expect(server.styles).toContain('kubai-line');
    expect(server.fallback).toContain('width="28"');
    expect(server.fallback).not.toContain('kubai-icon-lock');
  });

  it('hydrates the server SVG and forwards the existing element as a ref', () => {
    const { app, host } = browser(server.markup);
    const svg = host.querySelector('svg');
    const mask = svg.querySelector('mask');
    const ref = vi.fn();
    const dispose = app.hydrateFolder(host, ref);
    expect(host.querySelector('svg')).toBe(svg);
    expect(svg.querySelector('mask')).toBe(mask);
    expect(ref).toHaveBeenCalledWith(svg);
    dispose();
  });

  it('updates props and animation, and cleans up the parent trigger on disposal', async () => {
    const { app, host } = browser();
    const onActiveChange = vi.fn();
    const { dispose, setSize, setHover, setTitle } = app.mount(host, onActiveChange);
    const folder = host.querySelector('svg');
    expect(folder.classList.contains('highlighted')).toBe(true);
    const front = folder.querySelector('[data-n="front"]');
    const start = front.getAttribute('d');
    setSize(30);
    setHover(true);
    await vi.waitFor(() => expect(folder.getAttribute('width')).toBe('30'));
    await vi.waitFor(() => expect(front.getAttribute('d')).not.toBe(start));
    expect(folder.querySelector('[data-n="front"]')).toBe(front);
    setTitle('Open files');
    await vi.waitFor(() => {
      expect(folder.querySelector('title')?.textContent).toBe('Open files');
      expect(folder.querySelector('[data-n="front"]').getAttribute('d')).not.toBe(start);
    });
    setHover(false);
    await vi.waitFor(() => expect(folder.querySelector('[data-n="front"]').getAttribute('d')).toBe(start));
    host.click();
    expect(onActiveChange).toHaveBeenCalledExactlyOnceWith(true);
    const removeListener = vi.spyOn(host, 'removeEventListener');
    dispose();
    expect(removeListener).toHaveBeenCalledWith('click', expect.any(Function));
    host.click();
    expect(onActiveChange).toHaveBeenCalledTimes(1);
  });

  it('loads dynamic icons for the selected style and falls back on unknown names', async () => {
    const { app, host } = browser(server.fallback);
    const fallback = host.querySelector('svg');
    const { setName, dispose } = app.hydrateDynamic(host);
    expect(host.querySelector('svg')).toBe(fallback);
    await vi.waitFor(() => expect(host.querySelector('.kubai-line.kubai-icon-lock')).not.toBeNull());
    setName('does-not-exist');
    await vi.waitFor(() => {
      expect(host.querySelector('.kubai-icon')).toBeNull();
      expect(host.querySelector('svg')?.getAttribute('width')).toBe('28');
    });
    setName('camera');
    await vi.waitFor(() => expect(host.querySelector('.kubai-line.kubai-icon-camera')).not.toBeNull());
    dispose();
  });
});
