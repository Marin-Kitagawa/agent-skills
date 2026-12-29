# Kubai Icons for Rust

[Kubai Icons](https://icons.kubai.design/) for any Rust program that can draw SVG: thousands of icons in three styles (layered, two-tone and line), each with a hover motion of its own. The crate works out the pose of each part at a time and writes the frame as a standalone SVG string. It runs no JavaScript and depends on no UI toolkit.

```bash
cargo add kubai-icons
```

It needs Rust 1.82 or later. Versions follow the npm packages.

## Drawing

```rust
use kubai_icons::{duotone, layered, line};

let blue = [0x53, 0x93, 0xFF];

let folder = layered::folder();
let still = folder.svg(&layered::paint(blue));            // at rest
let moving = folder.svg_at(120.0, &layered::paint(blue)); // 120 ms into its motion

let camera = duotone::camera();
let held = camera.svg_at(camera.span(), &duotone::paint(blue));

let trash = line::trash().look(line::Variant::Outline, 2.0);
let outline = trash.svg(&line::paint(blue));
```

Find icons on the [website](https://icons.kubai.design/icons/). The documentation shows a picture of each.

- **Icons.** `layered`, `duotone` and `line` have a function for each icon: `folder-search` is `line::folder_search()`, and a name that is taken gets a trailing `_`, as in `line::type_()`. An executable holds only the icons it names. The `ALL` of each module lists them by name, and using it keeps them all.
- **Looks.** A line icon has the variants `Outline`, `LineDuo`, `Fill` and `SolidTint`. The stroke width picks the nearest geometry, as on the web. A layered icon has the variants `Color` and `Soft`, set in its `Paint`. A two-tone icon has one look.
- **Colours.** Each module's `paint` takes one colour and derives the other tones from it, as on the web. Set the fields of the `Paint` it gives for others. `tone` of a line or layered icon is the colour of what its corner badge means, such as green for a plus: put it in the paint's `badge`.
- **Part of a drawing.** `elements` and `elements_at` leave out the `<svg>` element.
- **Several icons in one document.** Gradients, masks, clips and filters have ids, which are global to an SVG document and to an HTML page with SVG inlined in it. Give each icon there a prefix of its own in the paint's `ids`, also when it is the same icon twice:

  ```rust
  use kubai_icons::{line, Paint};

  let paint = line::paint([0x5A, 0x76, 0xF2]);
  let look = line::trash().look(line::Variant::Fill, 2.0);
  let first = look.svg(&Paint { ids: "first-".into(), ..paint.clone() });
  let second = look.svg_at(120.0, &Paint { ids: "second-".into(), ..paint });
  ```

## Motion

The `Player` of each module keeps the state of one icon on screen. Tell the player when the hover changes and ask it for a frame. It also says whether another frame follows, so an icon at rest costs nothing.

```rust
use kubai_icons::layered;

let icon = layered::camera();
let paint = layered::paint([0x53, 0x93, 0xFF]);
let mut player = layered::Player::default();
player.hover(icon, true, 0.0);                      // milliseconds on your clock
let (svg, more) = player.frame(icon, 16.0, &paint); // draw it, and ask again if `more`
```

- A line icon plays its motion once and comes back to rest. A looping one stops at the end of a cycle after the hover is over.
- A layered or two-tone icon goes to a pose and holds it while it is hovered. When the hover is over it goes back from wherever it is.
- The layered bookmarks are also on or off: `layered::Player::select` turns one on. `layered::Icon::toggles` tells whether an icon has these states.

The crate does not read the system's setting for less motion. When it is on, keep a line icon still and use the `jump` of the other players.

## Renderers

- Some icons cut a gap with an SVG `<mask>`, so the renderer has to support masks.
- Layered icons also use gradients, clip paths and, for the shadow and the light on an edge, filters. A renderer without filters draws them flat.
- While the stroke of a line icon is being drawn, its dashes have to start again at each subpath, as SVG 2 says.

`resvg` does all of this. No icon needs a font: the letters in a few layered icons are outlines.

## Credits

The crate was written by [@ahonn](https://github.com/ahonn), who ported the motion of the line and two-tone icons to Rust ([#325](https://github.com/kubai087/kubai-icons/pull/325)). The layered icons were added on top of it.

[MIT](LICENSE). The letters in a few layered icons are outlines of the Go fonts, whose licence is in `THIRD-PARTY-NOTICES.txt`.
