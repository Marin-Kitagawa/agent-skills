# kubai-icons

Layered icons that move on hover: the framework-free core, a `<kubai-icon>` web component and one ES module per icon. Part of [Kubai Icons](https://icons.kubai.design/).

```bash
npm i kubai-icons
```

```js
import { createIcon, Folder, MailPlus } from 'kubai-icons';

document.body.append(createIcon(Folder, { size: 24 }), createIcon(MailPlus, { color: '#EC4899' }));
```

From a CDN, with no build step:

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/kubai-icons@0/dist/cdn/element.js"></script>
<kubai-icon name="folder-plus" size="32" color="#6366F1"></kubai-icon>
```

| Export | What it is |
| --- | --- |
| `kubai-icons` | Every icon (PascalCase) plus `createIcon`, `toSvg`, `replaceIcons`, `animate`, `bindTrigger` |
| `kubai-icons/icons/<name>` | One icon |
| `kubai-icons/dynamic` | `loadIcon(name)` and the list of names |
| `kubai-icons/element` | The `<kubai-icon>` custom element |
| `kubai-icons/icons.json` | Names, categories and tags |
| `kubai-icons/duotone`, `kubai-icons/line` | The two-tone and line styles, with the same paths below them (`/icons/<name>`, `/dynamic`, `/icons.json`) |

Options: `size`, `color` (defaults to currentColor), `variant` (`'color'` or `'soft'`), `badgeColor` (any colour or `'semantic'`; badges are black and white by default), `title`, `trigger` (`'hover'`, `'parent'`, `'auto'` or `'none'`; `'auto'` plays from the closest button, link, tab, menu item, switch, listbox option or `[data-kubai-trigger]` and leaves state glyphs and icons inside `[data-kubai-still]` still, see `triggerHost`). Line icons also take `strokeWidth` (any width above 0, default 2) and `variant` (`'outline'`, `'line-duo'`, `'fill'` or `'solid-tint'`); on the web component, `icon-style="line"` and `stroke-width`.

### Line icons from round to sharp

```bash
npx kubai-icons-style@latest 50
```

Run in a project that imports line icons (React, Vue, Svelte, Solid, React Native or plain JavaScript), this reshapes the icons in use anywhere from `round` (0, the default) through `neutral` and `crisp` to `sharp` (100). Pass `--corners`, `--curves`, `--spacing` (0 to 100) and `--ends round|flat` to tune each axis individually. The CLI writes the reshaped icons to `src/kubai-line` and updates your imports while keeping component names, props and hover motion unchanged. Re-run `npx kubai-icons-style@latest` after importing new line icons, or pass `round` to revert. Preview styles in the [icon browser](https://icons.kubai.design/icons/?style=line) and read the [style engine guide](https://icons.kubai.design/docs/guides/style-engine/).

[Documentation](https://icons.kubai.design/docs/javascript/) · MIT License
