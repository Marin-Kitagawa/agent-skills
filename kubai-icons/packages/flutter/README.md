# Kubai Icons for Flutter

[Kubai Icons](https://icons.kubai.design/) as Flutter widgets: thousands of icons in three styles (layered, two-tone and line), each with a motion of its own, drawn and animated natively. No SVG, no icon fonts, no dependencies.

<p>
  <img src="https://cdn.jsdelivr.net/npm/kubai-icons-static@0/svg/folder.svg" width="48" alt="folder" />
  <img src="https://cdn.jsdelivr.net/npm/kubai-icons-static@0/svg/bell.svg" width="48" alt="bell" />
  <img src="https://cdn.jsdelivr.net/npm/kubai-icons-static@0/svg/calendar-check.svg" width="48" alt="calendar-check" />
  <img src="https://cdn.jsdelivr.net/npm/kubai-icons-static@0/svg/lock.svg" width="48" alt="lock" />
  <img src="https://cdn.jsdelivr.net/npm/kubai-icons-static@0/svg/camera.svg" width="48" alt="camera" />
</p>

```bash
flutter pub add kubai_icons
```

```dart
import 'package:kubai_icons/kubai_icons.dart';

const KubaiIcon(KubaiIcons.folder, color: kubaiBlue)
const KubaiDuotoneIcon(KubaiDuotoneIcons.folder, color: kubaiIndigo)
const KubaiLineIcon(KubaiLineIcons.folder)
```

Find icons on the [website](https://icons.kubai.design/icons/). Names are the ones there in camel case (`alarm-clock` is `alarmClock`), and your editor shows a picture of each as you type. Only the icons you name are built into your app.

## Playing the motion

An icon plays by itself when the mouse is over it or it is tapped. To play it for something else:

```dart
// With the button round it: hovered, tapped or focused with the keyboard.
KubaiMotionArea(
  child: FilledButton.icon(
    onPressed: save,
    icon: const KubaiLineIcon(KubaiLineIcons.download),
    label: const Text('Save'),
  ),
)

// With your own state: in while it is true, and back.
KubaiLineIcon(KubaiLineIcons.wifi, active: connecting)

// Once each time a value changes.
KubaiDuotoneIcon(KubaiDuotoneIcons.bell, trigger: unread)

// With an animation of your own, from 0 to 1.
KubaiIcon(KubaiIcons.folder, progress: animation.value)

// Not at all.
const KubaiIcon(KubaiIcons.folder, interactive: false)
```

Icons only watch the pointer, so the buttons and lists around them get their taps as usual.

The motion follows the system's setting to reduce motion.

## Properties

All three widgets take these:

| Property | |
| --- | --- |
| `size` | Width and height. Defaults to the `IconTheme`'s size, 24 unless it is set |
| `color` | The colour the whole icon is derived from. Defaults to the `IconTheme`'s colour |
| `badgeColor` | The colour of the badge, such as the plus of `folderPlus` |
| `semanticBadge` | `true` colours the badge by its meaning: green for a plus or a check, red for a minus or a cross |
| `active`, `trigger`, `progress`, `interactive` | What plays the motion, as above |
| `semanticLabel` | What a screen reader says. Without it the icon is decoration, and is passed over |

And each style has its own:

| Widget | Property | |
| --- | --- | --- |
| `KubaiIcon` | `variant` | `KubaiIconVariant.color` or `.soft` |
| | `selected`, `onSelectedChanged` | The bookmarks, which a tap turns on and off |
| `KubaiDuotoneIcon` | `lightColor` | The light tone. Defaults to `color` at 40% |
| `KubaiLineIcon` | `strokeWidth` | Any width above 0 on a 24-unit grid. Defaults to 2 |
| | `variant` | `KubaiLineVariant.outline`, `.lineDuo`, `.fill` or `.solidTint` |
| | `background` | What the light tones of `lineDuo` and `solidTint` are mixed with |

The icons take the text colour of your theme unless you give them another. `kubaiBlue` and `kubaiIndigo` are the colours on the website. The shadow of a layered icon reaches a little outside its `size`.

## Every icon, for a picker

```dart
import 'package:kubai_icons/catalog.dart';

final found = KubaiCatalog.line.where((entry) => entry.matches('arrow left'));
```

`KubaiCatalog` lists the icons of each style with their category and tags. A list from it brings every icon of that style into your app: about 2 MB for the layered or the line icons, and half a megabyte for the two-tone ones.

To use one style alone, import `package:kubai_icons/layered.dart`, `duotone.dart` or `line.dart`.

## Requirements

Flutter 3.32 or newer, on every platform Flutter runs on. Versions follow the npm packages: `0.35.0` here has the icons of `kubai-icons@0.35.0`.

## License

The icons and this package are under the [MIT License](LICENSE). A few layered icons show letters or digits, drawn from the Go fonts; see [THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt).

Issues and changes go to [kubai087/kubai-icons](https://github.com/kubai087/kubai-icons/tree/master/packages/flutter).
