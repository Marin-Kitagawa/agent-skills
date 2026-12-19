# kubai-icons-static

[Kubai Icons](https://icons.kubai.design/) as standalone SVG files: every colour resolved, no script or stylesheet. For `<img>`, design tools and CDNs. For SwiftUI apps, use the [Swift package](https://icons.kubai.design/docs/swift/) instead.

```bash
npm i kubai-icons-static
```

```html
<img src="https://cdn.jsdelivr.net/npm/kubai-icons-static@0/svg/folder.svg" width="28" height="28" alt="" />
```

Each file includes a margin for the drop shadow, so a 28px image matches a live icon at 24px.

- `svg/`: the default blue (#5393FF)
- `svg-soft/`: the soft variant on blue-grey
- `svg-duotone/`: the two-tone style
- `svg-duotone-mono/`: the two-tone style in `currentColor`, the light tone at 40% opacity; on white it looks the same as `svg-duotone/`
- `svg-line/`: the line style, 2px strokes in `currentColor`
- `icons.json`, `duotone.json`, `line.json`, `categories.json`: metadata

In Xcode, asset catalogs and `NSImage` draw SVG with Apple's built-in renderer, which renders masks at low resolution and leaves out drop shadows. Most `svg/` and `svg-soft/` files use masks, as do some line and two-tone files, so these look blurry at larger sizes. For SwiftUI apps, use the [Swift package](https://icons.kubai.design/docs/swift/) instead: it draws every icon natively, in all three styles, sharp at every size and with its motion.

For any other color, request `https://icons.kubai.design/api/icon/folder.svg?color=EC4899`, or open an icon on the [website](https://icons.kubai.design/icons/) and download it in the color you pick.

MIT License
