# kubai-icons-react

[Kubai Icons](https://icons.kubai.design/) for React: one tree-shakable component per icon, rendered on the server and animated on hover.

```bash
npm i kubai-icons-react
```

```tsx
import { Folder, CalendarCheck, Bookmark } from 'kubai-icons-react';

<Folder />
<CalendarCheck size={32} color="#22C55E" badgeColor="semantic" />
<Bookmark variant="soft" onActiveChange={(saved) => save(saved)} />

<button data-kubai-trigger>
  <Folder size={18} trigger="parent" /> Open
</button>

<a href="/files"><span><Folder size={18} trigger="auto" /></span> Files</a>
```

`trigger`: `'hover'` (default, the icon itself), `'parent'` (the closest `[data-kubai-trigger]`, else the parent element), `'auto'` or `'none'`. With `'auto'` the motion plays from the closest button, link, tab, menu item, switch, listbox option or `[data-kubai-trigger]`; icons outside one, inside `[data-kubai-still]` (put it on a list whose rows shouldn't all move) and state glyphs (check, circle, dot, chevrons, loaders) stay still. A disabled parent doesn't play the motion.

Props: `size`, `color`, `variant`, `badgeColor`, `trigger`, `hover`, `active` / `defaultActive` / `onActiveChange`, `title`, plus any SVG prop. `DynamicIcon` from `kubai-icons-react/dynamic` loads an icon by name.

## Styles

Three styles share the same names where an icon exists in more than one:

| Style | Import from |
| --- | --- |
| Layered (default) | `kubai-icons-react` |
| Two-tone | `kubai-icons-react/duotone` |
| Line | `kubai-icons-react/line` |

Line icons also take `strokeWidth` (any width above 0, default 2) and `variant` (`outline`, `line-duo`, `fill` or `solid-tint`). To reshape line icons anywhere from `round` to `sharp`, run `npx kubai-icons-style@latest sharp` in your project root; see the [style engine guide](https://icons.kubai.design/docs/guides/style-engine/).

[Documentation](https://icons.kubai.design/docs/react/) · MIT License
