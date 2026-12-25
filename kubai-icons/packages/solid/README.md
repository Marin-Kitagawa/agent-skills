# kubai-icons-solid

[Kubai Icons](https://icons.kubai.design/) for Solid: tree-shakable SVG components with hover motion and server rendering.

```bash
npm i kubai-icons-solid
```

```tsx
import { Folder, BellOff } from 'kubai-icons-solid';

export function Toolbar() {
  return (
    <>
      <Folder size={28} color="#6366F1" />
      <BellOff variant="soft" title="Muted" />
    </>
  );
}
```

## Requirements and styles

Requires Solid 1.9 or later. SolidStart and server rendering work out of the box.

| Style | Entry point |
| --- | --- |
| Layered | `kubai-icons-solid` |
| Two-tone | `kubai-icons-solid/duotone` |
| Line | `kubai-icons-solid/line` |

For server rendering, use Solid 1.9.4 or later: earlier releases are affected by
the upstream XSS advisory [GHSA-3qxh-p7jc-5xh6](https://github.com/advisories/GHSA-3qxh-p7jc-5xh6).

Append `/icons/<name>` to a style entry for a single default export, for example
`import Folder from 'kubai-icons-solid/icons/folder'`. Append `/dynamic`
for `DynamicIcon`, which loads an icon by name in the browser. It renders its
`fallback` or an empty SVG at the requested size while loading, including on the server.

Props include `size`, `color`, `variant`, `badgeColor`, `trigger` (`hover`,
`parent`, `auto` or `none`), `hover`, `active`, `defaultActive`, `onActiveChange`, and
`title`, plus SVG attributes. Line icons take `strokeWidth` and the variants
`outline`, `line-duo`, `fill`, or `solid-tint`, and can be reshaped anywhere from
`round` to `sharp` via `npx kubai-icons-style@latest` ([style engine guide](https://icons.kubai.design/docs/guides/style-engine/)).
