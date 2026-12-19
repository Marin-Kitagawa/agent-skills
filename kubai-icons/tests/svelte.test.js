import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { JSDOM } from 'jsdom';
import { createRequire } from 'node:module';
import { compile as compileLatest } from 'svelte/compiler';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

// The CommonJS build bundles the compiler's own dependencies; the ESM source would pick up the newer copies
// hoisted for the latest Svelte and print broken server code.
const { compile: compileMin } = createRequire(import.meta.url)('svelte-v5-min/compiler');

const fixture = `
  <script>
    import { Folder as NamedFolder, FolderIcon } from 'kubai-icons-svelte';
    import Folder from 'kubai-icons-svelte/icons/folder';
    import Bookmark from 'kubai-icons-svelte/icons/bookmark';
    import { Folder as DuotoneFolder } from 'kubai-icons-svelte/duotone';
    import Lock from 'kubai-icons-svelte/line/icons/lock';
    import { DynamicIcon } from 'kubai-icons-svelte/dynamic';
    import { DynamicIcon as DuotoneDynamic } from 'kubai-icons-svelte/duotone/dynamic';
    import { DynamicIcon as LineDynamic } from 'kubai-icons-svelte/line/dynamic';
    let { mode = 'hydrate', onActiveChange } = $props();
    let size = $state(24);
    let hover = $state(false);
    let title = $state(undefined);
    let name = $state('lock');
    let bound = $state(false);
    let guarded = $state(false);
    let allow = $state(false);
    export function getBound() { return bound; }
    export function getGuarded() { return guarded; }
    export function setAllow(value) { allow = value; }
    export function setSize(value) { size = value; }
    export function setHover(value) { hover = value; }
    export function setTitle(value) { title = value; }
    export function setName(value) { name = value; }
  </script>
  {#if mode === 'hydrate'}
    <Folder size={32} color="tomato" title="Files < more" class="example" />
  {:else if mode === 'reactive'}
    <Folder {size} {hover} {title} trigger="none" class="example" />
    <Bookmark trigger="parent" defaultActive={true} {onActiveChange} />
  {:else if mode === 'styles'}
    <NamedFolder /><FolderIcon /><DuotoneFolder /><Lock strokeWidth={3} />
  {:else if mode === 'repeated'}
    <Folder /><Folder />
  {:else if mode === 'dynamic'}
    <DynamicIcon {name} size={28} />
    <DuotoneDynamic {name} size={28} />
    <LineDynamic {name} size={28} />
  {:else if mode === 'bind'}
    <Bookmark trigger="parent" bind:active={bound} />
  {:else if mode === 'guard'}
    <Bookmark trigger="parent" bind:active={() => guarded, (value) => { if (allow) guarded = value; }} />
  {/if}
`;

describe.each([
  { version: '5.20.0', compile: compileMin, alias: { svelte: 'svelte-v5-min' } },
  { version: 'latest', compile: compileLatest }
])('kubai-icons-svelte (svelte $version)', ({ compile, alias }) => {
  let server, browserCode, dom;

  async function bundle(platform, contents) {
    const result = await build({
      stdin: { contents, resolveDir: process.cwd() },
      bundle: true,
      write: false,
      platform,
      alias,
      conditions: ['svelte'],
      format: platform === 'node' ? 'esm' : 'iife',
      globalName: 'kubaiFixture',
      plugins: [{
        name: 'svelte-app-compiler',
        setup(b) {
          b.onResolve({ filter: /^kubai-icons\/(?:duotone\/|line\/)?dynamic$/ }, ({ path }) => ({
            path: platform === 'node' ? 'server-loader' : path, namespace: 'icon-loader'
          }));
          b.onLoad({ filter: /.*/, namespace: 'icon-loader' }, ({ path }) => ({
            resolveDir: process.cwd(),
            contents: platform === 'node'
              ? 'export let calls = 0; export async function loadIcon() { calls++; }'
              : `import { loadIcon as load } from ${JSON.stringify(fileURLToPath(import.meta.resolve(path)))};
                 export function loadIcon(name) {
                   const result = load(name);
                   return globalThis.delayIcon?.(name, result) ?? result;
                 }`
          }));
          b.onResolve({ filter: /^fixture\.svelte$/ }, () => ({ path: 'fixture.svelte', namespace: 'fixture' }));
          b.onLoad({ filter: /\.svelte$/ }, (args) => ({
            contents: compile(args.namespace === 'fixture' ? fixture : fs.readFileSync(args.path, 'utf8'), {
              filename: args.path,
              generate: platform === 'node' ? 'server' : 'client'
            }).js.code,
            loader: 'js',
            resolveDir: args.namespace === 'fixture' ? process.cwd() : path.dirname(args.path)
          }));
        }
      }]
    });
    expect(result.outputFiles[0].text).toContain('packages/svelte/dist');
    return result.outputFiles[0].text;
  }

  beforeAll(async () => {
    const [serverCode, clientCode] = await Promise.all([
      bundle('node', `
        import App from 'fixture.svelte';
        import { render } from 'svelte/server';
        import Folder from 'kubai-icons-svelte/icons/folder';
        import { Folder as NamedFolder, FolderIcon } from 'kubai-icons-svelte';
        export { calls as dynamicLoads } from 'kubai-icons/dynamic';
        export const exportsMatch = Folder === NamedFolder && Folder === FolderIcon;
        export function markup(mode) { return render(App, { props: { mode } }).body; }
      `),
      bundle('browser', `
        import App from 'fixture.svelte';
        import { mount, hydrate, unmount, flushSync } from 'svelte';
        export function start(target, mode, hydrating, onActiveChange) {
          const app = (hydrating ? hydrate : mount)(App, { target, props: { mode, onActiveChange } });
          flushSync();
          return {
            setSize: value => flushSync(() => app.setSize(value)),
            setHover: value => flushSync(() => app.setHover(value)),
            setTitle: value => flushSync(() => app.setTitle(value)),
            setName: value => flushSync(() => app.setName(value)),
            getBound: () => app.getBound(),
            getGuarded: () => app.getGuarded(),
            setAllow: value => flushSync(() => app.setAllow(value)),
            dispose: () => unmount(app)
          };
        }
      `)
    ]);
    server = await import(`data:text/javascript;base64,${Buffer.from(serverCode).toString('base64')}`);
    browserCode = clientCode + '\n globalThis.kubaiFixture = kubaiFixture;';
  });

  function browser(markup = '') {
    dom = new JSDOM(`<main data-kubai-trigger>${markup}</main>`, {
      pretendToBeVisual: true, runScripts: 'dangerously'
    });
    dom.window.eval(browserCode);
    return { app: dom.window.kubaiFixture, host: dom.window.document.querySelector('main') };
  }

  afterEach(() => dom?.window.close());

  it('renders all styles and gives repeated instances distinct SVG mask IDs', () => {
    expect(server.exportsMatch).toBe(true);
    const html = server.markup('hydrate');
    expect(html).toContain('width="32"');
    expect(html).toContain('role="img"');
    expect(html).toContain('tomato');
    expect(html).toContain('kubai-icon-folder example');
    expect(html).toContain('<title>Files &lt; more</title>');
    const repeated = server.markup('repeated');
    expect(repeated).not.toContain('__K__');
    const ids = Array.from(repeated.matchAll(/<mask id="([^"]+)"/g), ([, id]) => id);
    expect(ids.length).toBeGreaterThan(1);
    expect(new Set(ids).size).toBe(ids.length);
    const styles = server.markup('styles');
    expect(styles).toContain('kubai-duotone');
    expect(styles).toContain('kubai-line');
  });

  it('renders dynamic placeholders without requesting icons during SSR', async () => {
    const fallback = server.markup('dynamic');
    expect(fallback.match(/width="28"/g)).toHaveLength(3);
    expect(fallback).not.toContain('kubai-icon-lock');
    await Promise.resolve();
    expect(server.dynamicLoads).toBe(0);
  });

  it('hydrates the existing SVG and mask without hydration warnings', async () => {
    const { app, host } = browser(server.markup('hydrate'));
    const svg = host.querySelector('svg');
    const mask = svg.querySelector('mask');
    const warn = vi.spyOn(dom.window.console, 'warn');
    const mounted = app.start(host, 'hydrate', true);
    expect(host.querySelector('svg')).toBe(svg);
    expect(svg.querySelector('mask')).toBe(mask);
    expect(warn).not.toHaveBeenCalled();
    await mounted.dispose();
  });

  it('writes toggles back through bind:active', async () => {
    const { app, host } = browser();
    const mounted = app.start(host, 'bind', false);
    host.click();
    await vi.waitFor(() => expect(mounted.getBound()).toBe(true));
    host.click();
    await vi.waitFor(() => expect(mounted.getBound()).toBe(false));
    await mounted.dispose();
  });

  it('keeps the icon unchanged when a function binding rejects a toggle', async () => {
    const { app, host } = browser();
    const mounted = app.start(host, 'guard', false);
    const svg = host.querySelector('svg');
    const before = svg.innerHTML;
    host.click();
    await new Promise((resolve) => setTimeout(resolve, 600));
    expect(mounted.getGuarded()).toBe(false);
    expect(svg.innerHTML).toBe(before);
    mounted.setAllow(true);
    host.click();
    await vi.waitFor(() => expect(mounted.getGuarded()).toBe(true));
    await vi.waitFor(() => expect(svg.innerHTML).not.toBe(before));
    await mounted.dispose();
  });

  it('updates props and animation and removes parent listeners on unmount', async () => {
    const { app, host } = browser();
    const onActiveChange = vi.fn();
    const mounted = app.start(host, 'reactive', false, onActiveChange);
    const folder = host.querySelector('svg');
    const front = folder.querySelector('[data-n="front"]');
    const start = front.getAttribute('d');
    mounted.setSize(30);
    expect(folder.getAttribute('width')).toBe('30');
    mounted.setHover(true);
    await vi.waitFor(() => expect(front.getAttribute('d')).not.toBe(start));
    mounted.setTitle('Open files');
    expect(folder.querySelector('title')?.textContent).toBe('Open files');
    expect(folder.querySelector('[data-n="front"]')).toBe(front);
    mounted.setHover(false);
    await vi.waitFor(() => expect(front.getAttribute('d')).toBe(start));
    host.click();
    expect(onActiveChange).toHaveBeenCalledExactlyOnceWith(false);
    const removeListener = vi.spyOn(host, 'removeEventListener');
    await mounted.dispose();
    expect(removeListener).toHaveBeenCalledWith('click', expect.any(Function));
    host.click();
    expect(onActiveChange).toHaveBeenCalledTimes(1);
  });

  it('hydrates dynamic fallbacks and loads each style when the name changes', async () => {
    const { app, host } = browser(server.markup('dynamic'));
    const fallbacks = [...host.querySelectorAll('svg')];
    const mounted = app.start(host, 'dynamic', true);
    expect(fallbacks).toHaveLength(3);
    fallbacks.forEach((svg, index) => expect(host.querySelectorAll('svg')[index]).toBe(svg));
    await vi.waitFor(() => {
      expect(host.querySelectorAll('.kubai-icon-lock')).toHaveLength(3);
      expect(host.querySelector('.kubai-duotone.kubai-icon-lock')).not.toBeNull();
      expect(host.querySelector('.kubai-line.kubai-icon-lock')).not.toBeNull();
    });
    mounted.setName('constructor');
    await vi.waitFor(() => {
      expect(host.querySelectorAll('.kubai-icon')).toHaveLength(0);
      expect([...host.querySelectorAll('svg')].map(svg => svg.getAttribute('width'))).toEqual(['28', '28', '28']);
    });
    mounted.setName('camera');
    await vi.waitFor(() => expect(host.querySelectorAll('.kubai-icon-camera')).toHaveLength(3));
    await mounted.dispose();
  });

  it('keeps the new icon when an earlier request finishes last', async () => {
    const { app, host } = browser();
    let release;
    const gate = new Promise((resolve) => { release = resolve; });
    const delayed = [];
    dom.window.delayIcon = (name, result) => {
      if (name !== 'lock') return result;
      const pending = gate.then(() => result);
      delayed.push(pending);
      return pending;
    };
    const mounted = app.start(host, 'dynamic', false);
    await vi.waitFor(() => expect(delayed).toHaveLength(3));
    mounted.setName('camera');
    await vi.waitFor(() => expect(host.querySelectorAll('.kubai-icon-camera')).toHaveLength(3));
    release();
    await Promise.all(delayed);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(host.querySelectorAll('.kubai-icon-camera')).toHaveLength(3);
    expect(host.querySelector('.kubai-icon-lock')).toBeNull();
    await mounted.dispose();
  });
});
