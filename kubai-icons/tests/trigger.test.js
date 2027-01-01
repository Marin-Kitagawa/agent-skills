// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import { createApp, h } from 'vue';
import { animate, bindTrigger, createIcon, triggerHost, Folder as folder } from 'kubai-icons';
import { Folder as ReactFolder, Check as ReactCheck } from 'kubai-icons-react/line';
import { Folder as VueFolder } from 'kubai-icons-vue/line';
import { Folder as duotoneFolder } from 'kubai-icons/duotone';
import { Folder as lineFolder } from 'kubai-icons/line';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const page = (html) => {
  document.body.innerHTML = html;
  return { svg: document.querySelector('svg'), byId: (id) => document.getElementById(id) };
};

const listenersOn = (el) => {
  const types = [];
  const add = el.addEventListener.bind(el);
  el.addEventListener = (type, ...rest) => { types.push(type); add(type, ...rest); };
  return types;
};

describe('triggerHost', () => {
  it.each([
    ['a button', '<button id="h"><span><svg></svg></span> Open</button>'],
    ['a link', '<a id="h" href="/files"><span><svg></svg></span></a>'],
    ['role=button', '<div id="h" role="button"><svg></svg></div>'],
    ['a tab', '<div id="h" role="tab"><svg></svg></div>'],
    ['a menu item', '<div role="menu"><div id="h" role="menuitem"><svg></svg></div></div>'],
    ['a switch', '<div id="h" role="switch"><svg></svg></div>'],
    ['[data-kubai-trigger]', '<div id="h" data-kubai-trigger><div><svg></svg></div></div>']
  ])('auto plays from the closest %s', (_, html) => {
    const { svg, byId } = page(html);
    expect(triggerHost(svg, { name: 'folder' }, 'auto')).toBe(byId('h'));
  });

  it.each([
    ['outside any interactive element', '<div><svg></svg></div>', 'folder'],
    ['in a link without href', '<a><svg></svg></a>', 'folder'],
    ['inside [data-kubai-still]', '<ul data-kubai-still><li><a href="/x"><svg></svg></a></li></ul>', 'folder'],
    ['for a check mark', '<div role="menuitemradio"><svg></svg></div>', 'check'],
    ['for a chevron', '<button><svg></svg></button>', 'chevron-down'],
    ['for chevrons', '<button><svg></svg></button>', 'chevrons-up-down'],
    ['for a spinner', '<button><svg></svg></button>', 'loader-circle'],
    ['for a dot', '<button><svg></svg></button>', 'dot']
  ])('auto stays still %s', (_, html, name) => {
    const { svg } = page(html);
    expect(triggerHost(svg, { name }, 'auto')).toBeNull();
  });

  it('auto still plays for icons whose name only contains a state glyph', () => {
    const { svg, byId } = page('<button id="h"><svg></svg></button>');
    expect(triggerHost(svg, { name: 'circle-check' }, 'auto')).toBe(byId('h'));
  });

  it('keeps hover, parent and none as they were', () => {
    const { svg, byId } = page('<ul data-kubai-still><button><span id="p"><svg></svg></span></button></ul>');
    expect(triggerHost(svg, { name: 'check' })).toBe(svg);
    expect(triggerHost(svg, { name: 'check' }, 'hover')).toBe(svg);
    expect(triggerHost(svg, { name: 'check' }, 'parent')).toBe(byId('p'));
    expect(triggerHost(svg, { name: 'check' }, 'none')).toBeNull();
  });
});

describe('bindTrigger', () => {
  it.each([
    ['<button id="h" disabled></button>', false],
    ['<div id="h" role="button" aria-disabled="true"></div>', false],
    ['<button id="h"></button>', true]
  ])('%s plays: %s', (html, plays) => {
    const { byId } = page(html);
    const host = byId('h');
    const svg = createIcon(folder, { trigger: 'none' });
    host.append(svg);
    const ctl = animate(svg, folder);
    bindTrigger(host, ctl, folder);
    host.dispatchEvent(new PointerEvent('pointerenter'));
    expect(ctl.hovered).toBe(plays);
    ctl.destroy();
  });

  it.each([
    ['pointerenter', 'mouse', false, true],
    ['pointerenter', 'mouse', true, false],
    ['click', 'touch', true, false]
  ])('%s (%s) on an option with aria-disabled="%s" plays: %s', (type, pointerType, disabled, plays) => {
    const { byId } = page(`
      <div role="listbox">
        <div id="option" role="option" aria-disabled="${disabled}"><span id="icon"></span> Open</div>
      </div>
    `);
    const option = byId('option');
    const svg = createIcon(folder, { trigger: 'none' });
    byId('icon').append(svg);

    const host = triggerHost(svg, folder, 'auto');
    expect(host).toBe(option);

    const controller = animate(svg, folder);
    const unbind = bindTrigger(host, controller, folder);
    option.dispatchEvent(new PointerEvent(type, { pointerType }));
    expect(controller.hovered).toBe(plays);
    option.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
    expect(controller.hovered).toBe(false);
    unbind();
    controller.destroy();
  });
});

// Chromium makes an <svg> with focus listeners focusable, so a click draws a focus ring around it.
describe('focus on the icon itself', () => {
  const FOCUS = ['focusin', 'focusout', 'focus', 'blur'];
  const listening = (el) => {
    const types = new Set();
    const add = el.addEventListener.bind(el), remove = el.removeEventListener.bind(el);
    el.addEventListener = (type, ...rest) => { types.add(type); add(type, ...rest); };
    el.removeEventListener = (type, ...rest) => { types.delete(type); remove(type, ...rest); };
    return { focus: () => FOCUS.filter((type) => types.has(type)), all: () => [...types] };
  };
  const bound = (icon, attrs = '') => {
    const { byId } = page('<div id="d"></div>');
    const svg = createIcon(icon, { trigger: 'none' });
    if (attrs) svg.setAttribute('tabindex', attrs);
    byId('d').append(svg);
    const types = listening(svg);
    const ctl = animate(svg, icon);
    return { svg, types, ctl, unbind: bindTrigger(svg, ctl, icon) };
  };
  const changed = () => new Promise((r) => setTimeout(r));

  it.each([['layered', folder], ['two-tone', duotoneFolder], ['line', lineFolder]])('a %s icon without tabindex has no focus listeners and still plays on hover', (_, icon) => {
    const { svg, types, ctl, unbind } = bound(icon);
    expect(types.focus()).toEqual([]);
    svg.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
    expect(ctl.hovered).toBe(true);
    unbind();
    ctl.destroy();
  });

  it('an icon with a tabindex plays on focus', () => {
    const { svg, ctl, unbind } = bound(folder, '0');
    svg.focus();
    expect(ctl.hovered).toBe(true);
    svg.blur();
    expect(ctl.hovered).toBe(false);
    unbind();
    ctl.destroy();
  });

  it('follows a tabindex set or removed later', async () => {
    const { svg, types, ctl, unbind } = bound(folder);
    svg.setAttribute('tabindex', '0');
    await changed();
    svg.focus();
    expect(ctl.hovered).toBe(true);
    svg.removeAttribute('tabindex');
    await changed();
    expect(ctl.hovered).toBe(false);
    expect(types.focus()).toEqual([]);
    unbind();
    svg.setAttribute('tabindex', '0');
    await changed();
    expect(types.all()).toEqual([]);
    ctl.destroy();
  });

  it('keeps the focus listeners on a parent', () => {
    const { byId } = page('<button id="b"></button>');
    const svg = createIcon(folder, { trigger: 'none' });
    byId('b').append(svg);
    const onButton = listening(byId('b')), onIcon = listening(svg);
    const ctl = animate(svg, folder);
    const unbind = bindTrigger(byId('b'), ctl, folder);
    expect(onButton.focus()).toEqual(['focusin', 'focusout']);
    expect(onIcon.all()).toEqual([]);
    byId('b').focus();
    expect(ctl.hovered).toBe(true);
    unbind();
    ctl.destroy();
  });
});

describe("trigger: 'auto' in the components", () => {
  it('binds a React icon to the button around it, and a check mark to nothing', async () => {
    const { byId } = page('<button id="b"><span id="slot"></span> Open</button><button id="c"><span id="slot2"></span></button>');
    const onButton = listenersOn(byId('b'));
    const onCheck = listenersOn(byId('c'));
    await act(async () => createRoot(byId('slot')).render(createElement(ReactFolder, { trigger: 'auto' })));
    await act(async () => createRoot(byId('slot2')).render(createElement(ReactCheck, { trigger: 'auto' })));
    expect(onButton).toEqual(expect.arrayContaining(['pointerenter', 'pointerleave', 'focusin', 'focusout', 'click']));
    expect(onCheck).toEqual([]);
  });

  it('binds a Vue icon to the link around it', () => {
    const { byId } = page('<a id="a" href="/files"><span id="slot"></span> Files</a>');
    const onLink = listenersOn(byId('a'));
    createApp({ render: () => h(VueFolder, { trigger: 'auto' }) }).mount(byId('slot'));
    expect(onLink).toEqual(expect.arrayContaining(['pointerenter', 'pointerleave']));
  });

  it('binds createIcon to the button it is attached to in the same task', async () => {
    const { byId } = page('<button id="b"></button><div id="d"></div>');
    const onButton = listenersOn(byId('b'));
    const onDiv = listenersOn(byId('d'));
    byId('b').append(createIcon(folder, { trigger: 'auto' }));
    byId('d').append(createIcon(folder, { trigger: 'auto' }));
    await Promise.resolve();
    expect(onButton).toContain('pointerenter');
    expect(onDiv).toEqual([]);
  });
});
