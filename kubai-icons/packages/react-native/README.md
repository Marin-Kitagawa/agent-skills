# kubai-icons-react-native

[Kubai Icons](https://icons.kubai.design/) for React Native and Expo: the layered, two-tone and line icons as components, drawn with `react-native-svg`, each with a motion of its own.

With Expo:

```bash
npx expo install react-native-svg
npm i kubai-icons-react-native
```

In other React Native apps, install both with `npm i kubai-icons-react-native react-native-svg` and run `pod install` for iOS.

```tsx
import Folder from 'kubai-icons-react-native/duotone/icons/folder';
import Lock from 'kubai-icons-react-native/line/icons/lock';

<Folder size={32} color="#5A76F2" />
<Lock color="#1F2937" strokeWidth={1.5} />
```

Find icons on the [website](https://icons.kubai.design/icons/).

## Importing

| Style | One icon | By name |
| --- | --- | --- |
| Layered | `kubai-icons-react-native/layered/icons/folder` | `import { Folder } from 'kubai-icons-react-native/layered'` |
| Two-tone | `kubai-icons-react-native/duotone/icons/folder` | `import { Folder } from 'kubai-icons-react-native/duotone'` |
| Line | `kubai-icons-react-native/line/icons/folder` | `import { Folder } from 'kubai-icons-react-native/line'` |

Import icons one at a time, as in the first column. An import by name goes through a file that lists every icon of the style, and unless your bundler removes what you don't use, they all end up in your app.

On the web, the shadow and the edge light of the layered icons are SVG filters. Here they are drawn as paths, which keeps them fast on Android; they look very close to the web, and not exactly the same.

## Playing the motion

An icon plays when it is tapped. To play it for something else:

```tsx
import { KubaiMotionArea } from 'kubai-icons-react-native';

// With the button round it
<KubaiMotionArea>
  <Pressable onPress={save}>
    <Download />
    <Text>Save</Text>
  </Pressable>
</KubaiMotionArea>

// With your own state: in while it is true, and back
<Wifi active={connecting} />

// Once each time a value changes
<Bell trigger={unread} />

// Not at all
<Folder interactive={false} />
```

Icons and areas only watch touches, so the buttons and lists around them get their taps as usual. A scroll is not a tap.

With the system's setting to reduce motion on, line icons stay still, and layered and two-tone icons change pose without moving.

## Props

| Prop | |
| --- | --- |
| `size` | Width and height. Default 24 |
| `color` | The colour the icon is drawn in. Default black: React Native has no surrounding text colour to follow, so set it for dark mode |
| `badgeColor` | The colour of the badge, such as the plus of `folder-plus`, or `"semantic"`: green for a plus or a check, red for a minus or a cross |
| `lightColor` | Two-tone and line icons: the light tone. Default: `color` mixed with white |
| `active`, `trigger`, `interactive` | What plays the motion, as above |
| `accessibilityLabel` | What a screen reader says. Without it the icon is decoration, and is passed over |

Layered icons also take `variant`: `color` (default) or `soft`, with lighter fills and deeper outlines. For a layered icon with two states, such as `bookmark`, `active` changes it to its other state.

Line icons also take:

| Prop | |
| --- | --- |
| `strokeWidth` | Any width above 0 on a 24-unit grid. Default 2 |
| `variant` | `outline` (default), `line-duo`, `fill` or `solid-tint` |
| `background` | What the light tones of `line-duo` and `solid-tint` are mixed with. Default white |

To reshape line icons anywhere from `round` to `sharp`, run `npx kubai-icons-style@latest sharp` in the project's root folder ([style engine guide](https://icons.kubai.design/docs/guides/style-engine/)).

Other props go to the `<Svg>` the icon is drawn in, and for layered icons to the `<View>` round it. Colours can be any that React Native takes. A `PlatformColor` cannot be mixed, so its light tone is the colour itself, partly see-through.

## Requirements

React Native 0.79 or newer and `react-native-svg` 15 or newer.

MIT License
