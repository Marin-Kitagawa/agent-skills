# kubai-icons-style

The Kubai style engine: one command that redraws the Kubai line icons your project uses, anywhere between round and sharp. Part of [Kubai Icons](https://icons.kubai.design/).

```bash
npx kubai-icons-style@latest sharp
```

Run it in the root folder of a project that imports line icons from `kubai-icons-react/line`, `kubai-icons-vue/line`, `kubai-icons-svelte/line`, `kubai-icons-solid/line`, `kubai-icons-react-native/line` or `kubai-icons/line`, version 0.32.0 or later. It writes the redrawn icons to `src/kubai-line` and points your imports at them. The components keep their names, props and hover motion, and still need the icon package.

| Argument | What it does |
| --- | --- |
| `round`, `neutral`, `crisp`, `sharp` or `0` to `100` | The style. `round` is the default look and puts your imports back |
| none | Draws the icons again in the style they have, with any imported since |
| `--corners`, `--curves`, `--spacing` | `0` to `100`, one by one |
| `--ends` | `round` or `flat` |
| `--dir`, `--out` | The project folder, and the file to write |
| `--dry-run` | Says what would change, and changes nothing |

[Try the styles](https://icons.kubai.design/icons/?style=line) · [Guide](https://icons.kubai.design/docs/guides/style-engine/)

## License

Free to use for any product, commercial or not, but not open source. The redrawn icons may not be published as an icon library, and the engine may not be used in other icon libraries or icon tools. See [LICENSE](https://github.com/kubai087/kubai-icons/blob/master/licenses/LICENSE-ENGINE). The icon packages themselves are MIT.
