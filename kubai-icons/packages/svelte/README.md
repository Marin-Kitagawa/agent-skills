# kubai-icons-svelte

Animated [Kubai Icons](https://icons.kubai.design/) for Svelte 5.20 or later in the 5.x series. Install with `npm i kubai-icons-svelte` in a Svelte or SvelteKit project.

```svelte
<script>
  import { Folder } from 'kubai-icons-svelte';
  import { DynamicIcon } from 'kubai-icons-svelte/line/dynamic';
</script>

<button data-kubai-trigger><Folder size={18} trigger="parent" /> Open folder</button>
<a href="/files"><span><Folder size={18} trigger="auto" /></span> Files</a>
<DynamicIcon name="lock" size={24} />
```

Use the main entry for layered icons, `/duotone` for two-tone icons and `/line` for line icons. Each supports named exports (`Folder` and `FolderIcon`), a per-icon default import (`/icons/folder`) and a `/dynamic` entry. Named icons render their SVG on the server. Dynamic icons render a sized placeholder until the client loads the selected icon.

Components accept SVG attributes, `title` for an accessible name, and the shared `size`, `color`, `variant`, `badgeColor`, `strokeWidth`, `trigger` (`'hover'`, `'parent'`, `'auto'` or `'none'`), `hover`, `active`, `defaultActive` and `onActiveChange` props. Line icons can also be reshaped anywhere from `round` to `sharp` by running `npx kubai-icons-style@latest sharp` in your project root; see the [style engine guide](https://icons.kubai.design/docs/guides/style-engine/). The package ships Svelte source so the app's compiler handles SSR and hydration.
